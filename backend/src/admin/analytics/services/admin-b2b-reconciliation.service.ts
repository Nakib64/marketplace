import { Injectable } from '@nestjs/common';
import { DepositProofStatus, KybStatus, OrderStatus, RfqStatus, WithdrawalStatus } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service.js';

@Injectable()
export class AdminB2bReconciliationService {
  constructor(private readonly prisma: PrismaService) {}

  async getB2bSummary() {
    const activeEscrowStatuses: OrderStatus[] = [
      OrderStatus.FUNDED,
      OrderStatus.IN_PRODUCTION,
      OrderStatus.DISPATCHED,
      OrderStatus.PARTIALLY_RECEIVED,
      OrderStatus.DISPUTED,
    ];

    const [
      fundedOrdersAgg,
      activeOrdersAgg,
      orgWalletsAgg,
      pendingProofsCount,
      verifiedProofsAgg,
      pendingPayoutsAgg,
      verifiedOrgsCount,
      pendingKybCount,
      activeSkusCount,
      openRfqsCount,
    ] = await Promise.all([
      this.prisma.purchaseOrder.aggregate({
        _sum: { escrowAmount: true, platformFee: true, releasedAmount: true },
        where: { status: { in: [...activeEscrowStatuses, OrderStatus.COMPLETED] } },
      }),
      this.prisma.purchaseOrder.aggregate({
        _sum: { escrowAmount: true, releasedAmount: true },
        where: { status: { in: activeEscrowStatuses } },
      }),
      this.prisma.organization.aggregate({ _sum: { walletBalance: true } }),
      this.prisma.escrowDepositProof.count({ where: { status: DepositProofStatus.PENDING } }),
      this.prisma.escrowDepositProof.aggregate({ _sum: { amount: true }, where: { status: DepositProofStatus.VERIFIED } }),
      this.prisma.withdrawal.aggregate({ _sum: { amount: true }, where: { status: WithdrawalStatus.PENDING } }),
      this.prisma.organization.count({ where: { kybStatus: KybStatus.VERIFIED } }),
      this.prisma.organization.count({ where: { kybStatus: { in: [KybStatus.PENDING_REVIEW, KybStatus.UNVERIFIED] } } }),
      this.prisma.catalogProduct.count({ where: { isActive: true } }),
      this.prisma.rfq.count({ where: { status: RfqStatus.OPEN } }),
    ]);

    const b2bGmv = Number(fundedOrdersAgg._sum.escrowAmount || 0);
    const totalReleasedFromOrders = Number(fundedOrdersAgg._sum.releasedAmount || 0);
    const activePoEscrowHeld = Math.max(
      0,
      Math.round((Number(activeOrdersAgg._sum.escrowAmount || 0) - Number(activeOrdersAgg._sum.releasedAmount || 0)) * 100) / 100,
    );
    const organizationWalletTotal = Number(orgWalletsAgg._sum.walletBalance || 0);
    const pendingWithdrawalLiabilities = Number(pendingPayoutsAgg._sum.amount || 0);
    const ledgerVariance = Math.round((b2bGmv - totalReleasedFromOrders - activePoEscrowHeld) * 100) / 100;

    return {
      b2bGmv,
      b2bPlatformFees: Number(fundedOrdersAgg._sum.platformFee || 0),
      activePoEscrowHeld,
      organizationWalletTotal,
      pendingProofsCount,
      verifiedBankInflows: Number(verifiedProofsAgg._sum.amount || 0),
      pendingWithdrawalLiabilities,
      verifiedOrgsCount,
      pendingKybCount,
      activeSkusCount,
      openRfqsCount,
      ledgerVariance: Math.max(0, ledgerVariance),
    };
  }
}
