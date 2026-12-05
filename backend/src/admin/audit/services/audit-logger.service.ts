import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as crypto from 'node:crypto';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { AuditLogQueryDto } from '../dto/audit-log-query.dto.js';

export interface LogActionParams {
  adminId: string;
  action: string;
  targetType: string;
  targetId?: string;
  details?: string;
  ipAddress?: string;
}

export function computeAuditEntryHash(prevHash: string, params: LogActionParams): string {
  const canonical = [prevHash, params.adminId, params.action, params.targetType, params.targetId || '', params.details || ''].join('|');
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

@Injectable()
export class AuditLoggerService {
  constructor(private readonly prisma: PrismaService) {}

  async logAction(params: LogActionParams) {
    const baseData = {
      adminId: params.adminId,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      details: params.details,
      ipAddress: params.ipAddress,
    };

    if (typeof (this.prisma.auditLog as any).findFirst !== 'function') {
      return this.prisma.auditLog.create({ data: baseData });
    }

    const latest = await this.prisma.auditLog.findFirst({
      where: { entryHash: { not: null } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      select: { entryHash: true },
    });
    const prevHash = latest?.entryHash ?? 'GENESIS';
    const entryHash = computeAuditEntryHash(prevHash, params);

    return this.prisma.auditLog.create({
      data: { ...baseData, prevHash, entryHash },
    });
  }

  async getAuditLogs(query: AuditLogQueryDto) {
    const { action, targetType, adminId, page = 1, limit = 25 } = query;
    const skip = (page - 1) * limit;
    const where: Prisma.AuditLogWhereInput = {
      ...(action ? { action } : {}),
      ...(targetType ? { targetType } : {}),
      ...(adminId ? { adminId } : {}),
    };

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
