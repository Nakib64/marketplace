import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { computeAuditEntryHash } from '../audit/services/audit-logger.service.js';

@Injectable()
export class AuditChainSubService {
  constructor(private readonly prisma: PrismaService) {}

  async verifyAuditChain() {
    const logs = await this.prisma.auditLog.findMany({
      where: { entryHash: { not: null } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    let expectedPrev = 'GENESIS';
    for (const row of logs) {
      const recomputed = computeAuditEntryHash(expectedPrev, {
        adminId: row.adminId,
        action: row.action,
        targetType: row.targetType,
        targetId: row.targetId ?? undefined,
        details: row.details ?? undefined,
      });
      if (row.prevHash !== expectedPrev || row.entryHash !== recomputed) {
        return { valid: false, checkedCount: logs.length, brokenLogId: row.id };
      }
      expectedPrev = row.entryHash;
    }
    return { valid: true, checkedCount: logs.length, latestHash: expectedPrev };
  }

  async getCollusionAndSlaAlerts() {
    const setting = await (this.prisma.platformSetting as any)?.findUnique?.({ where: { id: 'default' } });
    const windowDays = Number(setting?.disputeWindowDays ?? 14);
    const cutoff = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);
    const [activePos, overdueDispatchedCount] = await Promise.all([
      this.prisma.purchaseOrder.findMany({
        where: { status: { in: [OrderStatus.FUNDED, OrderStatus.IN_PRODUCTION, OrderStatus.DISPATCHED] } },
        include: {
          buyerOrg: { select: { bankAccounts: { select: { accountNumber: true } }, members: { select: { userId: true } } } },
          supplierOrg: { select: { bankAccounts: { select: { accountNumber: true } }, members: { select: { userId: true } } } },
        },
        take: 100,
      }),
      this.prisma.purchaseOrder.count({
        where: { status: OrderStatus.DISPATCHED, updatedAt: { lt: cutoff } },
      }),
    ]);

    const collusionAlerts = activePos
      .filter((po) => {
        const buyerUsers = new Set(po.buyerOrg.members.map((m) => m.userId));
        const sharedUser = po.supplierOrg.members.some((m) => buyerUsers.has(m.userId));
        const buyerBanks = new Set(po.buyerOrg.bankAccounts.map((b) => b.accountNumber));
        const sharedBank = po.supplierOrg.bankAccounts.some((b) => buyerBanks.has(b.accountNumber));
        return sharedUser || sharedBank;
      })
      .map((po) => ({ poId: po.id, poNumber: po.poNumber, reason: 'Shared member or bank account detected' }));

    return { collusionAlerts, overdueDispatchedCount };
  }
}
