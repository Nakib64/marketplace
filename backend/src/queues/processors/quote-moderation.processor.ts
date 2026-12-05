import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { AuditLoggerService } from '../../admin/audit/services/audit-logger.service.js';
import { AntiCircumventionService } from '../../admin/moderation/services/anti-circumvention.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RedisService } from '../../redis/redis.service.js';
import { RedisQueueService } from '../services/redis-queue.service.js';
import { QueueJob } from '../types/queue-job.types.js';
import type { QuoteJobPayload } from '../types/quote-job.types.js';

@Injectable()
export class QuoteModerationProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(QuoteModerationProcessor.name);
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor(
    private readonly redisQueue: RedisQueueService,
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
    private readonly antiCircumvention: AntiCircumventionService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  onModuleInit() {
    this.isRunning = true;
    const loop = async () => {
      if (!this.isRunning) return;
      try {
        await this.processNextJob();
      } catch (err: any) {
        this.logger.error(`Quote queue error: ${err.message}`);
      } finally {
        if (this.isRunning) this.timer = setTimeout(loop, 800);
      }
    };
    this.timer = setTimeout(loop, 300);
  }

  onModuleDestroy() {
    this.isRunning = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  async processNextJob(): Promise<QueueJob<QuoteJobPayload> | null> {
    const job = await this.redisQueue.dequeue<QuoteJobPayload>(RedisQueueService.QUOTES_QUEUE);
    if (!job) return null;

    job.attempts++;
    try {
      await this.scanQuote(job.payload);
      job.processedAt = new Date().toISOString();
      return job;
    } catch (err: any) {
      if (job.attempts >= job.maxAttempts) {
        await this.redisQueue.moveToDeadLetter(RedisQueueService.QUOTES_QUEUE, job, err.message);
      } else {
        await this.redis.lpush(RedisQueueService.QUOTES_QUEUE, JSON.stringify(job));
      }
      throw err;
    }
  }

  async scanQuote(payload: QuoteJobPayload): Promise<boolean> {
    const combinedText = [payload.notes || '', ...(payload.lineNotes || [])].join(' ').trim();
    const scan = combinedText ? this.antiCircumvention.scanContent(combinedText) : { isFlagged: false, reasons: [] };

    const matchingTotalCount = await this.prisma.quote.count({
      where: {
        rfqId: payload.rfqId,
        id: { not: payload.quoteId },
        totalAmount: payload.totalAmount,
      },
    });

    const reasons = [...scan.reasons];
    if (matchingTotalCount > 0) {
      reasons.push('Collusive pricing anomaly: exact total matches peer bidder on this RFQ');
    }

    if (!reasons.length) return false;

    const reasonText = reasons.join('; ');
    await this.prisma.quote.update({
      where: { id: payload.quoteId },
      data: { isFlagged: true, flagReason: reasonText },
    });

    await this.auditLogger.logAction({
      adminId: 'SYSTEM',
      action: 'QUOTE_AUTO_FLAGGED',
      targetType: 'QUOTE',
      targetId: payload.quoteId,
      details: reasonText,
    });

    return true;
  }
}
