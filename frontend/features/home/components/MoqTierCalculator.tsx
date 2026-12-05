'use client';

import React from 'react';
import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { cn, formatCurrency } from '@/lib/utils';

interface MoqTierCalculatorProps {
  product: ShowcaseProduct;
  qty: number;
  onChangeQty: (qty: number) => void;
}

export function MoqTierCalculator({ product, qty, onChangeQty }: MoqTierCalculatorProps) {
  const activeTier =
    [...product.tiers].reverse().find((t) => qty >= t.minQty) || product.tiers[0];
  const discountPct =
    product.basePrice > 0
      ? Math.max(0, Math.round(((product.basePrice - activeTier.unitPrice) / product.basePrice) * 100))
      : 0;
  const totalValue = qty * activeTier.unitPrice;
  const escrowAdvance = Math.round(totalValue * 0.3);
  const maxSlider = (product.tiers[product.tiers.length - 1]?.minQty || product.moq) * 2;

  return (
    <div className="rounded-sm bg-surface-secondary p-5 space-y-4 border border-outline">
      <div className="flex items-center justify-between gap-3">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">
          MOQ Volume Calculator
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-outline font-label text-label-md tabular-nums text-on-surface">
          {qty.toLocaleString()} {product.unit}s
        </span>
      </div>

      <input
        type="range"
        min={product.moq}
        max={maxSlider}
        step={Math.max(5, Math.round(product.moq / 10))}
        value={qty}
        onChange={(e) => onChangeQty(Number(e.target.value))}
        aria-label="Order quantity"
        className="w-full accent-primary cursor-pointer"
      />

      <div className="grid grid-cols-3 gap-2.5">
        {product.tiers.map((tier) => {
          const isSelected = activeTier.minQty === tier.minQty;
          return (
            <button
              key={tier.minQty}
              type="button"
              onClick={() => onChangeQty(tier.minQty)}
              className={cn(
                'min-w-0 flex flex-col justify-between rounded-sm px-3 py-2.5 text-left border transition-colors cursor-pointer',
                isSelected
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-elevated text-on-surface border-outline hover:border-outline-strong'
              )}
            >
              <span className="font-label text-label-sm uppercase opacity-85 tabular-nums truncate">
                {tier.minQty.toLocaleString()}+ {product.unit}
              </span>
              <span className="font-title text-title-md tabular-nums mt-1 truncate">
                {formatCurrency(tier.unitPrice)}
                <span className="font-body text-body-sm font-normal opacity-75">
                  /{product.unit}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t border-outline grid grid-cols-2 gap-4 items-start">
        <div className="min-w-0">
          <p className="font-label text-label-sm uppercase text-on-surface-muted">
            Contract Total (USD)
          </p>
          <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">
            {formatCurrency(totalValue)}
          </p>
          <p className="font-body text-body-sm text-jade-text mt-0.5">
            {discountPct > 0 ? `Save ${discountPct}% vs base tier` : 'Standard MOQ tier'}
          </p>
        </div>
        <div className="min-w-0 pl-4 border-l border-outline">
          <p className="font-label text-label-sm uppercase text-on-surface-muted">
            30% Escrow Advance
          </p>
          <p className="font-headline text-headline-sm text-primary tabular-nums mt-1">
            {formatCurrency(escrowAdvance)}
          </p>
          <p className="font-body text-body-sm text-on-surface-muted mt-0.5">
            70% released on GRN
          </p>
        </div>
      </div>
    </div>
  );
}
