import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { buildDefaultPoMilestones, computePoFinancials } from '../orders/utils/commission-tier.util.js';
import { B2bPolicySubService } from './services/b2b-policy-sub.service.js';

describe('B2bPolicySubService & Custom Runtime Split Rules', () => {
  it('rejects milestone splits that do not total 100%', async () => {
    const svc = new B2bPolicySubService({} as any);
    await expect(
      svc.updatePolicy({
        commissionTiers: [{ maxAmount: null, ratePercent: 3.0 }],
        stripeMaxLimit: 25000,
        milestoneAdvancePercent: 40,
        milestoneDispatchPercent: 40,
        milestoneGrnPercent: 30,
        highValuePayoutThreshold: 2500,
        escrowBankName: 'Column N.A.',
        escrowBankBranch: 'San Francisco',
        escrowBankAccountName: 'Meridian Trust',
        escrowBankAccountNumber: '123456',
        escrowBankRoutingNumber: '121145349',
        requireKybBeforePayout: true,
        disputeWindowDays: 14,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('persists policy cleanly and computes dynamic milestone & commission brackets', async () => {
    const upsert = vi.fn().mockResolvedValue({});
    const findUnique = vi.fn().mockResolvedValue({
      commissionTiers: [{ maxAmount: 50000, ratePercent: 4.0 }, { maxAmount: null, ratePercent: 1.5 }],
      stripeMaxLimit: 35000,
      milestoneAdvancePercent: 20,
      milestoneDispatchPercent: 50,
      milestoneGrnPercent: 30,
      highValuePayoutThreshold: 5000,
      escrowBankName: 'JPMorgan Chase',
      escrowBankBranch: 'New York Commercial',
      escrowBankAccountName: 'Escrow A/C',
      escrowBankAccountNumber: '998877',
      escrowBankRoutingNumber: '021000021',
      requireKybBeforePayout: true,
      disputeWindowDays: 21,
    });
    const svc = new B2bPolicySubService({ platformSetting: { upsert, findUnique } } as any);

    const saved = await svc.updatePolicy({
      commissionTiers: [{ maxAmount: 50000, ratePercent: 4.0 }, { maxAmount: null, ratePercent: 1.5 }],
      stripeMaxLimit: 35000,
      milestoneAdvancePercent: 20,
      milestoneDispatchPercent: 50,
      milestoneGrnPercent: 30,
      highValuePayoutThreshold: 5000,
      escrowBankName: 'JPMorgan Chase',
      escrowBankBranch: 'New York Commercial',
      escrowBankAccountName: 'Escrow A/C',
      escrowBankAccountNumber: '998877',
      escrowBankRoutingNumber: '021000021',
      requireKybBeforePayout: true,
      disputeWindowDays: 21,
    });

    expect(saved.stripeMaxLimit).toBe(35000);
    const milestones = buildDefaultPoMilestones(10_000, { advance: 20, dispatch: 50, grn: 30 });
    expect(milestones.map((m) => m.amount)).toEqual([2000, 5000, 3000]);

    const fee = computePoFinancials(100_000, 0, 0, saved.commissionTiers);
    expect(fee.rate).toBe(1.5);
    expect(fee.platformFee).toBe(1500);
  });
});
