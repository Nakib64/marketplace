import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { WithdrawalMethod, WithdrawalStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { RequestOrgWithdrawalDto } from '../dto/org-withdrawal.dto.js';

@Injectable()
export class OrgWalletSubService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrganizationLedger(orgId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: orgId },
      select: { id: true, slug: true, legalName: true, tradeName: true, kybStatus: true, walletBalance: true },
    });
    if (!org) throw new NotFoundException('Organization not found.');

    const [withdrawals, bankAccounts, recentOrders] = await Promise.all([
      this.prisma.withdrawal.findMany({
        where: { organizationId: orgId },
        include: { bankAccount: { select: { bankName: true, branchName: true, accountNumber: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.bankAccount.findMany({ where: { organizationId: orgId }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] }),
      this.prisma.purchaseOrder.findMany({
        where: { OR: [{ buyerOrgId: orgId }, { supplierOrgId: orgId }] },
        select: { id: true, poNumber: true, escrowAmount: true, releasedAmount: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
    ]);

    return {
      organization: org,
      walletBalance: Number(org.walletBalance),
      withdrawals,
      bankAccounts,
      recentOrders,
    };
  }

  async requestOrganizationPayout(orgId: string, userId: string, dto: RequestOrgWithdrawalDto) {
    const setting = await (this.prisma.platformSetting as any)?.findUnique?.({ where: { id: 'default' } });
    const requireKyb = setting?.requireKybBeforePayout ?? true;
    if (requireKyb && (this.prisma.organization as any)?.findUnique) {
      const org = await this.prisma.organization.findUnique({ where: { id: orgId }, select: { kybStatus: true } });
      if (org && org.kybStatus !== 'VERIFIED') {
        throw new BadRequestException('Organization KYB must be VERIFIED before requesting corporate payouts.');
      }
    }

    const isBankRail = (
      [WithdrawalMethod.ACH, WithdrawalMethod.WIRE_TRANSFER, WithdrawalMethod.CORPORATE_CHEQUE] as WithdrawalMethod[]
    ).includes(dto.method);

    let resolvedAccountNumber = dto.accountNumber?.trim() || '';
    if (isBankRail) {
      if (!dto.bankAccountId) {
        throw new BadRequestException('Select a corporate bank account for ACH, Wire Transfer, or cheque payouts.');
      }
      const bank = await this.prisma.bankAccount.findFirst({
        where: { id: dto.bankAccountId, organizationId: orgId },
      });
      if (!bank) throw new NotFoundException('Selected bank account not found on your organization.');
      if (!bank.isVerified) {
        throw new BadRequestException('Bank account must be KYB-verified before corporate disbursements.');
      }
      resolvedAccountNumber = `${bank.bankName} · ${bank.accountNumber}`;
    } else if (!resolvedAccountNumber || resolvedAccountNumber.length < 4) {
      throw new BadRequestException('Enter a valid Stripe Connect account ID or corporate payout email for instant USD settlement.');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.organization.updateMany({
        where: { id: orgId, walletBalance: { gte: dto.amount } },
        data: { walletBalance: { decrement: dto.amount } },
      });
      if (updated.count === 0) {
        throw new BadRequestException('Insufficient organization wallet balance for this payout.');
      }

      const withdrawal = await tx.withdrawal.create({
        data: {
          freelancerId: userId,
          organizationId: orgId,
          bankAccountId: isBankRail ? dto.bankAccountId : null,
          amount: dto.amount,
          method: dto.method,
          accountNumber: resolvedAccountNumber,
          status: WithdrawalStatus.PENDING,
        },
      });
      return { message: 'Corporate payout request submitted.', withdrawal };
    });
  }
}
