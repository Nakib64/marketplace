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

export function buildDefaultPoMilestones(
  escrowAmount: number,
  splits: { advance: number; dispatch: number; grn: number } = { advance: 30, dispatch: 40, grn: 30 },
) {
  const advPct = Math.max(0, Math.min(100, splits.advance));
  const dispPct = Math.max(0, Math.min(100 - advPct, splits.dispatch));
  const grnPct = Math.max(0, 100 - advPct - dispPct);
  const advance = roundMoney(escrowAmount * (advPct / 100));
  const dispatch = roundMoney(escrowAmount * (dispPct / 100));
  const finalGrn = roundMoney(escrowAmount - advance - dispatch);

  return [
    {
      sequence: 1,
      title: 'Production Advance Release',
      percentage: advPct,
      amount: advance,
      triggerType: MilestoneTrigger.ADVANCE,
    },
    {
      sequence: 2,
      title: 'Dispatch & Challan Verification',
      percentage: dispPct,
      amount: dispatch,
      triggerType: MilestoneTrigger.ON_DISPATCH,
    },
    {
      sequence: 3,
      title: 'Final GRN Acceptance',
      percentage: grnPct,
      amount: finalGrn,
      triggerType: MilestoneTrigger.ON_GRN,
    },
  ];
}
