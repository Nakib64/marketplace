import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MilestoneStatus, OrderStatus } from '@prisma/client';
import { roundMoney } from '../../../orders/utils/commission-tier.util.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { AuditLoggerService } from '../../audit/services/audit-logger.service.js';

@Injectable()
export class AdminPoDisputesSubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  getDisputedOrders() {
    return this.prisma.purchaseOrder.findMany({
      where: { status: OrderStatus.DISPUTED },
      orderBy: { updatedAt: 'desc' },
      include: {
        buyerOrg: { select: { id: true, legalName: true, tradeName: true } },
        supplierOrg: { select: { id: true, legalName: true, tradeName: true } },
        _count: { select: { shipments: true, grns: true } },
      },
      take: 60,
    });
  }

  async getOrderDisputeDossier(poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: {
        buyerOrg: { select: { id: true, slug: true, legalName: true, tradeName: true, binVatNumber: true, city: true } },
        supplierOrg: { select: { id: true, slug: true, legalName: true, tradeName: true, binVatNumber: true, city: true } },
        lineItems: true,
        milestones: { orderBy: { sequence: 'asc' } },
        shipments: { orderBy: { dispatchedAt: 'desc' } },
        grns: { orderBy: { createdAt: 'desc' } },
        depositProofs: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!po) throw new NotFoundException('Disputed Purchase Order not found.');
    return po;
  }

  async resolveOrderDispute(
    adminId: string,
    poId: string,
    resolution: 'REFUND' | 'RELEASE' | 'SPLIT',
    supplierPercent = 50,
    adminNotes = '',
  ) {
    const po = await this.prisma.purchaseOrder.findUnique({ where: { id: poId } });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.status !== OrderStatus.DISPUTED) {
      throw new BadRequestException('Only DISPUTED Purchase Orders can be arbitrated.');
    }

    const remainingGross = Math.max(0, roundMoney(Number(po.escrowAmount) - Number(po.releasedAmount)));
    const pct = resolution === 'REFUND' ? 0 : resolution === 'RELEASE' ? 100 : Math.max(0, Math.min(100, supplierPercent));
    const supplierGross = roundMoney(remainingGross * (pct / 100));
    const feeRatio = Number(po.escrowAmount) > 0 ? Number(po.platformFee) / Number(po.escrowAmount) : 0;
    const supplierNet = roundMoney(supplierGross * (1 - feeRatio));
    const buyerRefundGross = roundMoney(remainingGross - supplierGross);
    const finalStatus = resolution === 'REFUND' ? OrderStatus.REFUNDED : OrderStatus.COMPLETED;

    const result = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.purchaseOrder.updateMany({
        where: { id: poId, status: OrderStatus.DISPUTED },
        data: { status: finalStatus, releasedAmount: roundMoney(Number(po.releasedAmount) + supplierGross) },
      });
      if (claimed.count === 0) throw new BadRequestException('Dispute already resolved.');

      if (supplierNet > 0) {
        await tx.organization.update({
          where: { id: po.supplierOrgId },
          data: { walletBalance: { increment: supplierNet } },
        });
      }
      if (buyerRefundGross > 0) {
        await tx.organization.update({
          where: { id: po.buyerOrgId },
          data: { walletBalance: { increment: buyerRefundGross } },
        });
      }
      await tx.poMilestone.updateMany({
        where: { poId, status: { in: [MilestoneStatus.LOCKED, MilestoneStatus.ELIGIBLE] } },
        data: {
          status: resolution === 'REFUND' ? MilestoneStatus.REFUNDED : MilestoneStatus.RELEASED,
          releasedAt: new Date(),
        },
      });
      return { poId, resolution, supplierNet, buyerRefundGross, finalStatus };
    });

    await this.auditLogger.logAction({
      adminId,
      action: `PO_DISPUTE_${resolution}`,
      targetType: 'PURCHASE_ORDER',
      targetId: poId,
      details: adminNotes || `Resolved PO dispute (${pct}% supplier / ${100 - pct}% buyer refund)`,
    });
    return result;
  }
}
