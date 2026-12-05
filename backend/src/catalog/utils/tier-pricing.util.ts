import { BadRequestException } from '@nestjs/common';

export interface PriceTierInput {
  minQty: number;
  maxQty?: number | null;
  unitPrice: number;
}

export function normalizeAndValidateTiers(moq: number, tiers: PriceTierInput[]) {
  if (!tiers || tiers.length === 0) {
    throw new BadRequestException('At least one bulk price tier is required.');
  }

  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);

  if (sorted[0].minQty !== moq) {
    throw new BadRequestException(
      `First price tier minQty (${sorted[0].minQty}) must equal product MOQ (${moq}).`,
    );
  }

  for (let i = 0; i < sorted.length; i++) {
    const curr = sorted[i];
    if (curr.unitPrice <= 0) {
      throw new BadRequestException('Tier unitPrice must be greater than zero.');
    }
    if (curr.maxQty != null && curr.maxQty < curr.minQty) {
      throw new BadRequestException('Price tier maxQty cannot be less than minQty.');
    }
    if (i < sorted.length - 1) {
      if (curr.maxQty == null) {
        throw new BadRequestException('Only the final highest quantity tier may leave maxQty open.');
      }
      if (sorted[i + 1].minQty <= curr.maxQty) {
        throw new BadRequestException(
          `Overlapping price tiers detected around quantity ${sorted[i + 1].minQty}.`,
        );
      }
    }
  }

  return sorted;
}

export function calculateTierBreakdown(qty: number, tiers: PriceTierInput[]) {
  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
  const basePrice = Number(sorted[0]?.unitPrice ?? 0);
  const matched =
    [...sorted].reverse().find((t) => qty >= t.minQty && (t.maxQty == null || qty <= t.maxQty)) ||
    sorted[sorted.length - 1] ||
    sorted[0];

  const unitPrice = Number(matched?.unitPrice ?? basePrice);
  const subtotal = Math.round(qty * unitPrice * 100) / 100;
  const discountPct =
    basePrice > 0 ? Math.max(0, Math.round(((basePrice - unitPrice) / basePrice) * 100)) : 0;

  return {
    unitPrice,
    basePrice,
    discountPct,
    subtotal,
    escrowAdvance30: Math.round(subtotal * 0.3 * 100) / 100,
  };
}
