import { BadRequestException, Injectable } from '@nestjs/common';
import { DEFAULT_COMMISSION_BRACKETS } from '../../orders/utils/commission-tier.util.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { UpdateB2bPolicyDto } from '../dto/b2b-policy.dto.js';

@Injectable()
export class B2bPolicySubService {
  constructor(private readonly prisma: PrismaService) {}

  async getPolicy() {
    let row = await this.prisma.platformSetting.findUnique({ where: { id: 'default' } });
    if (!row) {
      row = await this.prisma.platformSetting.create({
        data: {
          id: 'default',
          platformFeePercentage: 5.0,
          commissionTiers: DEFAULT_COMMISSION_BRACKETS as any,
        },
      });
    }
    return {
      commissionTiers: Array.isArray(row.commissionTiers) && row.commissionTiers.length > 0 ? row.commissionTiers : DEFAULT_COMMISSION_BRACKETS,
      sslcommerzMaxLimit: Number(row.sslcommerzMaxLimit),
      milestoneAdvancePercent: row.milestoneAdvancePercent,
      milestoneDispatchPercent: row.milestoneDispatchPercent,
      milestoneGrnPercent: row.milestoneGrnPercent,
      highValuePayoutThreshold: Number(row.highValuePayoutThreshold),
      escrowBankName: row.escrowBankName,
      escrowBankBranch: row.escrowBankBranch,
      escrowBankAccountName: row.escrowBankAccountName,
      escrowBankAccountNumber: row.escrowBankAccountNumber,
      escrowBankRoutingNumber: row.escrowBankRoutingNumber,
      requireKybBeforePayout: row.requireKybBeforePayout,
      disputeWindowDays: row.disputeWindowDays,
    };
  }

  async updatePolicy(dto: UpdateB2bPolicyDto) {
    const splitTotal = dto.milestoneAdvancePercent + dto.milestoneDispatchPercent + dto.milestoneGrnPercent;
    if (splitTotal !== 100) {
      throw new BadRequestException(`PO milestone percentages must sum to 100% (got ${splitTotal}%).`);
    }

    const tiers = dto.commissionTiers.map((t) => ({
      maxAmount: t.maxAmount == null ? null : Number(t.maxAmount),
      ratePercent: Number(t.ratePercent),
    }));

    const data = {
      commissionTiers: tiers as any,
      sslcommerzMaxLimit: dto.sslcommerzMaxLimit,
      milestoneAdvancePercent: dto.milestoneAdvancePercent,
      milestoneDispatchPercent: dto.milestoneDispatchPercent,
      milestoneGrnPercent: dto.milestoneGrnPercent,
      highValuePayoutThreshold: dto.highValuePayoutThreshold,
      escrowBankName: dto.escrowBankName.trim(),
      escrowBankBranch: dto.escrowBankBranch.trim(),
      escrowBankAccountName: dto.escrowBankAccountName.trim(),
      escrowBankAccountNumber: dto.escrowBankAccountNumber.trim(),
      escrowBankRoutingNumber: dto.escrowBankRoutingNumber.trim(),
      requireKybBeforePayout: dto.requireKybBeforePayout,
      disputeWindowDays: dto.disputeWindowDays,
    };

    await this.prisma.platformSetting.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', platformFeePercentage: 5.0, ...data },
    });

    return this.getPolicy();
  }
}
