import { BadRequestException } from '@nestjs/common';
import type { QuoteLineItemInputDto } from '../dto/submit-quote.dto.js';

export interface RfqLineReference {
  id: string;
  quantity: number;
}

export interface ComputedQuoteLine {
  rfqLineItemId: string;
  unitPrice: number;
  moq: number;
  lineTotal: number;
  notes: string | null;
}

export interface ComputedQuoteTotals {
  lines: ComputedQuoteLine[];
  subtotal: number;
  shippingCost: number;
  vatPercent: number;
  vatAmount: number;
  totalAmount: number;
}

export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function calculateQuoteTotals(
  rfqLines: RfqLineReference[],
  submittedLines: QuoteLineItemInputDto[],
  shippingCost: number,
  vatPercent: number,
): ComputedQuoteTotals {
  const rfqLineMap = new Map(rfqLines.map((l) => [l.id, l]));
  const seen = new Set<string>();
  const lines: ComputedQuoteLine[] = [];
  let subtotal = 0;

  for (const item of submittedLines) {
    if (seen.has(item.rfqLineItemId)) {
      throw new BadRequestException('Duplicate RFQ line item in quote submission.');
    }
    const target = rfqLineMap.get(item.rfqLineItemId);
    if (!target) {
      throw new BadRequestException(`Unknown RFQ line item: ${item.rfqLineItemId}`);
    }
    seen.add(item.rfqLineItemId);
    const unitPrice = roundMoney(item.unitPrice);
    const lineTotal = roundMoney(unitPrice * target.quantity);
    subtotal = roundMoney(subtotal + lineTotal);
    lines.push({
      rfqLineItemId: item.rfqLineItemId,
      unitPrice,
      moq: item.moq,
      lineTotal,
      notes: item.notes?.trim() || null,
    });
  }

  if (seen.size !== rfqLines.length) {
    throw new BadRequestException('Every RFQ line item must be quoted cleanly.');
  }

  const normalizedShipping = roundMoney(shippingCost);
  const normalizedVatPct = roundMoney(vatPercent);
  const vatAmount = roundMoney(subtotal * (normalizedVatPct / 100));
  const totalAmount = roundMoney(subtotal + normalizedShipping + vatAmount);

  return {
    lines,
    subtotal,
    shippingCost: normalizedShipping,
    vatPercent: normalizedVatPct,
    vatAmount,
    totalAmount,
  };
}
