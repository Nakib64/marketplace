import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { QuoteStatus, RfqStatus, RfqVisibility } from '@prisma/client';
import * as crypto from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RedisQueueService } from '../../queues/services/redis-queue.service.js';
import type { QuoteJobPayload } from '../../queues/types/quote-job.types.js';
import type { SubmitQuoteDto } from '../dto/submit-quote.dto.js';
import { calculateQuoteTotals } from '../utils/quote-math.util.js';
import { enforceOrgMonthlyBidQuota } from '../../subscriptions/utils/subscription-quota.util.js';

@Injectable()
export class QuotesSubmissionSubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisQueue: RedisQueueService,
  ) {}

  async submitQuote(supplierOrgId: string, userId: string, dto: SubmitQuoteDto) {
    const rfq = await this.prisma.rfq.findUnique({
      where: { id: dto.rfqId },
      include: { lineItems: { select: { id: true, quantity: true } } },
    });
    if (!rfq) throw new NotFoundException('RFQ not found');
    if (rfq.buyerOrgId === supplierOrgId) {
      throw new BadRequestException('Organizations cannot submit supplier quotes to their own RFQ.');
    }
    if (rfq.status === RfqStatus.CANCELED || rfq.status === RfqStatus.AWARDED || rfq.status === RfqStatus.DRAFT) {
      throw new BadRequestException(`RFQ is currently ${rfq.status} and not accepting quotes.`);
    }
    if (rfq.visibility === RfqVisibility.DIRECT_INVITE && !rfq.invitedSupplierOrgIds.includes(supplierOrgId)) {
      throw new ForbiddenException('Your organization was not invited to quote on this tender.');
    }

    const validUntil = new Date(dto.validUntil);
    if (validUntil <= new Date()) {
      throw new BadRequestException('Quote validity date must be in the future.');
    }

    const totals = calculateQuoteTotals(rfq.lineItems, dto.lineItems, dto.shippingCost, dto.vatPercent);
    const existing = await this.prisma.quote.findUnique({
      where: { rfqId_supplierOrgId: { rfqId: rfq.id, supplierOrgId } },
    });
    if (existing?.status === QuoteStatus.ACCEPTED) {
      throw new BadRequestException('Accepted quotes are locked and cannot be overwritten.');
    }
    if (!existing) {
      await enforceOrgMonthlyBidQuota(this.prisma, supplierOrgId);
    }

    const proformaNumber =
      existing?.proformaNumber ||
      `PI-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}-${crypto.randomBytes(1).toString('hex').toUpperCase()}`;

    const saved = await this.prisma.$transaction(async (tx) => {
      if (existing) {
        await tx.quoteLineItem.deleteMany({ where: { quoteId: existing.id } });
        return tx.quote.update({
          where: { id: existing.id },
          data: {
            submittedByUserId: userId,
            status: QuoteStatus.PENDING,
            shippingCost: totals.shippingCost,
            vatPercent: totals.vatPercent,
            vatAmount: totals.vatAmount,
            subtotal: totals.subtotal,
            totalAmount: totals.totalAmount,
            leadTimeDays: dto.leadTimeDays,
            validUntil,
            notes: dto.notes?.trim() || null,
            revisionNumber: existing.revisionNumber + 1,
            lineItems: { create: totals.lines },
          },
          include: { lineItems: true, supplierOrg: { select: { id: true, slug: true, legalName: true, tradeName: true } } },
        });
      }

      return tx.quote.create({
        data: {
          rfqId: rfq.id,
          supplierOrgId,
          submittedByUserId: userId,
          proformaNumber,
          shippingCost: totals.shippingCost,
          vatPercent: totals.vatPercent,
          vatAmount: totals.vatAmount,
          subtotal: totals.subtotal,
          totalAmount: totals.totalAmount,
          leadTimeDays: dto.leadTimeDays,
          validUntil,
          notes: dto.notes?.trim() || null,
          lineItems: { create: totals.lines },
        },
        include: { lineItems: true, supplierOrg: { select: { id: true, slug: true, legalName: true, tradeName: true } } },
      });
    });

    await this.redisQueue.enqueue<QuoteJobPayload>(
      RedisQueueService.QUOTES_QUEUE,
      existing ? 'QUOTE_REVISED' : 'QUOTE_SUBMITTED',
      {
        quoteId: saved.id,
        rfqId: rfq.id,
        totalAmount: Number(saved.totalAmount),
        notes: saved.notes || undefined,
        lineNotes: dto.lineItems.map((l) => l.notes).filter((n): n is string => Boolean(n)),
      },
    );

    return saved;
  }
}
