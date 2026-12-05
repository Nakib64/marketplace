import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DepositProofStatus, MilestoneStatus, MilestoneTrigger, OrderPaymentMethod, OrderStatus } from '@prisma/client';
import * as crypto from 'node:crypto';
import { StripeService } from '../../contracts/services/stripe.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { SubmitDepositProofDto } from '../dto/order-fulfillment.dto.js';
import { roundMoney } from '../utils/commission-tier.util.js';

@Injectable()
export class OrderFundingSubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripe: StripeService,
  ) {}

  async initiateStripe(buyerOrgId: string, userEmail: string, poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: { buyerOrg: { select: { legalName: true, tradeName: true } } },
    });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied.');
    if (po.status !== OrderStatus.AWAITING_FUNDING) {
      throw new BadRequestException('Purchase Order must be awaiting funding before gateway checkout.');
    }

    const setting = await this.prisma.platformSetting.findUnique({ where: { id: 'default' } });
    const limit = Number(setting?.stripeMaxLimit ?? 25000);
    if (Number(po.escrowAmount) > limit) {
      throw new BadRequestException(`Orders over USD $${limit.toLocaleString()} must use Corporate ACH / SWIFT Wire proof.`);
    }

    const tranId = `PO-${po.id.slice(0, 8)}-${Date.now()}`;
    await this.prisma.purchaseOrder.update({ where: { id: po.id }, data: { stripeSessionId: tranId, paymentMethod: OrderPaymentMethod.STRIPE } });
    return this.stripe.initPayment({ tranId, totalAmount: Number(po.escrowAmount), cusName: po.buyerOrg.tradeName || po.buyerOrg.legalName, cusEmail: userEmail, kind: 'PO', poId: po.id });
  }

  async submitDepositProof(buyerOrgId: string, userId: string, poId: string, dto: SubmitDepositProofDto) {
    const po = await this.prisma.purchaseOrder.findUnique({ where: { id: poId } });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied.');
    if (po.status !== OrderStatus.AWAITING_FUNDING) {
      throw new BadRequestException('Only Purchase Orders awaiting funding accept deposit slips.');
    }

    await this.prisma.purchaseOrder.update({ where: { id: poId }, data: { paymentMethod: OrderPaymentMethod.BANK_EFT_PROOF } });
    return this.prisma.escrowDepositProof.create({
      data: { poId, submittedByUserId: userId, bankName: dto.bankName.trim(), transactionRef: dto.transactionRef.trim(), transferDate: new Date(dto.transferDate), amount: roundMoney(dto.amount), slipUrl: dto.slipUrl },
    });
  }

  async fundOrderAtomically(poId: string) {
    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.purchaseOrder.updateMany({ where: { id: poId, status: OrderStatus.AWAITING_FUNDING }, data: { status: OrderStatus.FUNDED } });
      const po = await tx.purchaseOrder.findUniqueOrThrow({ where: { id: poId }, include: { buyerOrg: true, supplierOrg: true, milestones: true, invoices: true } });
      if (updated.count === 0) return po;

      const adv = po.milestones.find((m) => m.triggerType === MilestoneTrigger.ADVANCE);
      if (adv && adv.status === MilestoneStatus.LOCKED) {
        const feeRatio = Number(po.escrowAmount) > 0 ? Number(po.platformFee) / Number(po.escrowAmount) : 0;
        const grossAdv = Number(adv.amount);
        const netAdv = roundMoney(grossAdv * (1 - feeRatio));
        await tx.poMilestone.update({ where: { id: adv.id }, data: { status: MilestoneStatus.RELEASED, releasedAt: new Date() } });
        await tx.purchaseOrder.update({ where: { id: poId }, data: { releasedAmount: { increment: grossAdv } } });
        await tx.organization.update({ where: { id: po.supplierOrgId }, data: { walletBalance: { increment: netAdv } } });
      }
      if (!po.invoices.length) {
        await tx.invoice.create({
          data: { poId: po.id, invoiceNumber: `INV-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`, buyerBinVat: po.buyerOrg.binVatNumber, supplierBinVat: po.supplierOrg.binVatNumber, subtotal: po.subtotal, vatAmount: po.vatAmount, totalAmount: po.escrowAmount },
        });
      }
      return po;
    });
  }

  async verifyDepositProof(adminId: string, proofId: string, approve: boolean, reason?: string) {
    const proof = await this.prisma.escrowDepositProof.findUnique({ where: { id: proofId } });
    if (!proof) throw new NotFoundException('Deposit proof not found.');
    if (proof.status !== DepositProofStatus.PENDING) throw new BadRequestException('Only pending deposit proofs can be reviewed.');
    if (!approve) {
      return this.prisma.escrowDepositProof.update({ where: { id: proofId }, data: { status: DepositProofStatus.REJECTED, verifiedByAdminId: adminId, rejectionReason: reason?.trim() || 'Bank transfer unverified' } });
    }
    await this.prisma.escrowDepositProof.update({ where: { id: proofId }, data: { status: DepositProofStatus.VERIFIED, verifiedByAdminId: adminId } });
    return this.fundOrderAtomically(proof.poId);
  }
}
