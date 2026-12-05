'use client';

import React from 'react';
import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { cn } from '@/lib/utils';

interface MoqTierCalculatorProps {
  product: ShowcaseProduct;
  qty: number;
  onChangeQty: (qty: number) => void;
}

export function MoqTierCalculator({ product, qty, onChangeQty }: MoqTierCalculatorProps) {
  const activeTier =
    [...product.tiers].reverse().find((t) => qty >= t.minQty) || product.tiers[0];
  const discountPct = Math.round(((product.basePrice - activeTier.unitPrice) / product.basePrice) * 100);
  const totalValue = qty * activeTier.unitPrice;
  const escrowAdvance = Math.round(totalValue * 0.3);
  const maxSlider = product.tiers[product.tiers.length - 1].minQty * 2;

  return (
    <div className="rounded-2xl bg-[#F4F3EF] p-5 space-y-4 border border-[#141413]/8">
      <div className="flex items-center justify-between text-xs">
        <span className="uppercase tracking-[0.14em] text-[#63615B] font-semibold">
          MOQ Volume Calculator
        </span>
        <span className="tabular-figures font-semibold text-[#141413]">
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
        className="w-full accent-[#141413] cursor-pointer"
      />

      <div className="grid grid-cols-3 gap-2">
        {product.tiers.map((tier) => {
          const isSelected = activeTier.minQty === tier.minQty;
          return (
            <button
              key={tier.minQty}
              type="button"
              onClick={() => onChangeQty(tier.minQty)}
              className={cn(
                'rounded-xl px-3 py-2 text-left border transition-colors cursor-pointer',
                isSelected
                  ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                  : 'bg-white text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
              )}
            >
              <p className="text-[10px] opacity-75 tabular-figures">
                {tier.minQty.toLocaleString()}+ {product.unit}s
              </p>
              <p className="text-xs font-semibold tabular-figures mt-0.5">
                ৳{tier.unitPrice.toLocaleString()}
              </p>
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-[#141413]/8 grid grid-cols-2 gap-4 text-xs">
        <div>
          <p className="text-[#63615B]">Estimated Contract Total</p>
          <p className="font-serif text-2xl font-medium text-[#141413] tabular-figures">
            ৳{totalValue.toLocaleString()}
          </p>
          {discountPct > 0 && (
            <p className="text-[11px] text-[#1B3B32] font-medium">Save {discountPct}% vs base tier</p>
          )}
        </div>
        <div>
          <p className="text-[#63615B]">30% Escrow Advance</p>
          <p className="font-serif text-2xl font-medium text-[#141413] tabular-figures">
            ৳{escrowAdvance.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#63615B]">70% released upon GRN</p>
        </div>
      </div>
    </div>
  );
}
