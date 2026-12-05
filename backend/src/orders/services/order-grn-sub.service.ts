import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { GrnDecision, MilestoneStatus, OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { SubmitGrnDto } from '../dto/order-fulfillment.dto.js';
import { roundMoney } from '../utils/commission-tier.util.js';

@Injectable()
export class OrderGrnSubService {
  constructor(private readonly prisma: PrismaService) {}

  async submitGrn(buyerOrgId: string, userId: string, poId: string, dto: SubmitGrnDto) {
    if (dto.acceptedQty + dto.rejectedQty < 1) {
      throw new BadRequestException('GRN must record at least one accepted or rejected unit.');
    }

    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: { lineItems: true, milestones: { orderBy: { sequence: 'asc' } }, grns: true },
    });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Only buyer organization can inspect and log GRNs.');
    const allowed: OrderStatus[] = [OrderStatus.FUNDED, OrderStatus.IN_PRODUCTION, OrderStatus.DISPATCHED, OrderStatus.PARTIALLY_RECEIVED];
    if (!allowed.includes(po.status)) {
      throw new BadRequestException(`Cannot inspect GRN while Purchase Order status is ${po.status}.`);
    }

    const totalOrderedQty = Math.max(1, po.lineItems.reduce((sum, l) => sum + l.quantity, 0));
    const priorAccepted = po.grns.reduce((sum, g) => sum + g.acceptedQty, 0);
    if (priorAccepted + dto.acceptedQty > totalOrderedQty) {
      throw new BadRequestException(`Accepted quantity exceeds ordered units (${totalOrderedQty - priorAccepted} remaining).`);
    }

    const totalAccepted = priorAccepted + dto.acceptedQty;
    const isComplete = totalAccepted >= totalOrderedQty && dto.rejectedQty === 0;
    const decision: GrnDecision =
      dto.acceptedQty === 0 ? GrnDecision.REJECTED : isComplete ? GrnDecision.ACCEPTED : GrnDecision.PARTIAL;
    const nextStatus: OrderStatus =
      dto.acceptedQty === 0 && dto.rejectedQty > 0
        ? OrderStatus.DISPUTED
        : totalAccepted >= totalOrderedQty
          ? OrderStatus.COMPLETED
          : OrderStatus.PARTIALLY_RECEIVED;

    const escrowTotal = Number(po.escrowAmount);
    const alreadyReleasedGross = Number(po.releasedAmount);
    const targetCumulativeGross =
      totalAccepted >= totalOrderedQty
        ? escrowTotal
        : roundMoney(escrowTotal * (totalAccepted / totalOrderedQty));
    const grossDelta = Math.max(0, roundMoney(targetCumulativeGross - alreadyReleasedGross));
    const feeRatio = escrowTotal > 0 ? Number(po.platformFee) / escrowTotal : 0;
    const netDelta = roundMoney(grossDelta * (1 - feeRatio));

    return this.prisma.$transaction(async (tx) => {
      const grn = await tx.goodsReceiptNote.create({
        data: {
          poId,
          shipmentId: dto.shipmentId || null,
          inspectedByUserId: userId,
          acceptedQty: dto.acceptedQty,
          rejectedQty: dto.rejectedQty,
          notes: dto.notes?.trim() || null,
          inspectionPhotos: dto.inspectionPhotos || [],
          decision,
        },
      });

      if (grossDelta > 0) {
        await tx.organization.update({
          where: { id: po.supplierOrgId },
          data: {
            walletBalance: { increment: netDelta },
            ...(nextStatus === OrderStatus.COMPLETED ? { totalOrders: { increment: 1 } } : {}),
          },
        });
      }

      if (nextStatus === OrderStatus.COMPLETED) {
        await tx.poMilestone.updateMany({
          where: { poId, status: { in: [MilestoneStatus.LOCKED, MilestoneStatus.ELIGIBLE] } },
          data: { status: MilestoneStatus.RELEASED, releasedAt: new Date() },
        });
      }

      await tx.purchaseOrder.update({
        where: { id: poId },
        data: { status: nextStatus, releasedAmount: roundMoney(alreadyReleasedGross + grossDelta) },
      });

      return { grn, releasedGross: grossDelta, releasedNet: netDelta, orderStatus: nextStatus };
    });
  }
}
