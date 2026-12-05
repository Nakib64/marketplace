import { MilestoneTrigger } from '@prisma/client';

export interface CommissionBracket {
  maxAmount: number | null;
  ratePercent: number;
}

export const DEFAULT_COMMISSION_BRACKETS: CommissionBracket[] = [
  { maxAmount: 100_000, ratePercent: 5.0 },
  { maxAmount: 1_000_000, ratePercent: 3.5 },
  { maxAmount: null, ratePercent: 2.0 },
];

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function resolveCommissionRate(
  subtotal: number,
  customTiers?: unknown,
): number {
  const brackets =
    Array.isArray(customTiers) && customTiers.length > 0
      ? (customTiers as CommissionBracket[])
      : DEFAULT_COMMISSION_BRACKETS;

  const sorted = [...brackets].sort((a, b) => {
    if (a.maxAmount === null) return 1;
    if (b.maxAmount === null) return -1;
    return a.maxAmount - b.maxAmount;
  });

  const match = sorted.find((b) => b.maxAmount === null || subtotal <= b.maxAmount);
  return match ? Number(match.ratePercent) : 2.0;
}

export function computePoFinancials(
  subtotal: number,
  shippingCost: number,
  vatAmount: number,
  customTiers?: unknown,
  discountBps = 0,
) {
  const baseRate = resolveCommissionRate(subtotal, customTiers);
  const rate = Math.max(0.5, roundMoney(baseRate - Math.max(0, discountBps) / 100));
  const platformFee = roundMoney(subtotal * (rate / 100));
  const escrowAmount = roundMoney(subtotal + shippingCost + vatAmount);
  return { rate, platformFee, escrowAmount };
}

export function buildDefaultPoMilestones(escrowAmount: number) {
  const advance = roundMoney(escrowAmount * 0.3);
  const dispatch = roundMoney(escrowAmount * 0.4);
  const finalGrn = roundMoney(escrowAmount - advance - dispatch);

  return [
    {
      sequence: 1,
      title: 'Production Advance Release',
      percentage: 30,
      amount: advance,
      triggerType: MilestoneTrigger.ADVANCE,
    },
    {
      sequence: 2,
      title: 'Dispatch & Challan Verification',
      percentage: 40,
      amount: dispatch,
      triggerType: MilestoneTrigger.ON_DISPATCH,
    },
    {
      sequence: 3,
      title: 'Final GRN Acceptance',
      percentage: 30,
      amount: finalGrn,
      triggerType: MilestoneTrigger.ON_GRN,
    },
  ];
}
