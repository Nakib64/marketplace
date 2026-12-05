'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck, PackageCheck, Plus } from 'lucide-react';
import { useRfqCartStore } from '@/stores/useRfqCartStore';
import { cn } from '@/lib/utils';
import type { CatalogProductItem } from '../types/product.types';
import { computeTierOrderBreakdown, resolveMediaUrl } from '../utils/tierPricing';

export function MoqTierScrubber({ product }: { product: CatalogProductItem }) {
  const addItem = useRfqCartStore((s) => s.addItem);
  const [selection, setSelection] = useState<{ id: string; qty: number }>({
    id: product.id,
    qty: product.moq,
  });

  const qty = selection.id === product.id ? Math.max(selection.qty, product.moq) : product.moq;
  const setQty = (next: number) => setSelection({ id: product.id, qty: Math.max(next, product.moq) });

  const tiers = product.priceTiers.length
    ? product.priceTiers
    : [{ minQty: product.moq, maxQty: null, unitPrice: product.basePrice }];
  const maxSlider = Math.max(tiers[tiers.length - 1].minQty * 2, product.moq * 4);
  const step = Math.max(5, Math.round(product.moq / 10));
  const breakdown = computeTierOrderBreakdown(product, qty);

  return (
    <div className="rounded-2xl bg-[#F4F3EF] border border-[#141413]/10 p-6 space-y-5">
      <div className="flex items-center justify-between gap-4">
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#63615B] font-semibold">
          Tiered MOQ Calculator
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={product.moq}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || product.moq)}
            aria-label="Bulk order quantity"
            className="w-24 rounded-lg border border-[#141413]/15 bg-white px-2.5 py-1 text-right text-sm font-semibold tabular-figures text-[#141413]"
          />
          <span className="text-xs text-[#63615B]">{product.unitOfMeasure}s</span>
        </div>
      </div>

      <input
        type="range"
        min={product.moq}
        max={maxSlider}
        step={step}
        value={Math.min(qty, maxSlider)}
        onChange={(e) => setQty(Number(e.target.value))}
        aria-label="Volume slider"
        className="w-full accent-[#141413] cursor-pointer"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {tiers.map((tier) => {
          const isSelected = breakdown.activeTier.minQty === tier.minQty;
          return (
            <button
              key={tier.minQty}
              type="button"
              onClick={() => setQty(tier.minQty)}
              className={cn(
                'rounded-xl px-3.5 py-2.5 text-left border transition-colors cursor-pointer',
                isSelected ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]' : 'bg-white text-[#141413] border-[#141413]/10 hover:border-[#141413]/30'
              )}
            >
              <p className="text-[10px] opacity-75 tabular-figures">
                {tier.minQty.toLocaleString()}{tier.maxQty ? `–${tier.maxQty.toLocaleString()}` : '+'} {product.unitOfMeasure}s
              </p>
              <p className="text-sm font-semibold tabular-figures">
                ৳{tier.unitPrice.toLocaleString()} / {product.unitOfMeasure}
              </p>
            </button>
          );
        })}
      </div>

      <div className="border-t border-[#141413]/10 pt-4 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-[#63615B]">Unit Rate ({product.incoterms})</span>
          <span className="font-semibold tabular-figures text-[#141413]">
            ৳{breakdown.unitPrice.toLocaleString()}
            {breakdown.savingsPct > 0 && <span className="ml-2 text-[#1B3B32]">(-{breakdown.savingsPct}%)</span>}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#63615B]">Estimated Lot Subtotal</span>
          <span className="font-semibold tabular-figures text-[#141413]">৳{breakdown.subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between text-[#1B3B32] font-medium">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> 30% Escrow Advance Deposit
          </span>
          <span className="tabular-figures">৳{breakdown.advanceEscrow.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="button"
          onClick={() => addItem({ productId: product.id, slug: product.slug, sku: product.sku, title: product.title, imageUrl: resolveMediaUrl(product.images[0]?.url), uom: product.unitOfMeasure, moq: product.moq, desiredQty: qty, targetUnitPrice: breakdown.unitPrice })}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#141413] bg-white text-[#141413] py-3 px-4 text-xs font-medium hover:bg-[#EAE7E0] transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add to RFQ Basket
        </button>
        <Link href={`/buyer/rfqs/new?sku=${encodeURIComponent(product.sku)}&qty=${qty}`} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] py-3 px-5 text-xs font-medium hover:bg-[#262523] transition-colors">
          Post Direct RFQ <ArrowUpRight className="w-4 h-4" />
        </Link>
        {product.sampleAvailable && product.samplePrice !== null && (
          <Link href={`/buyer/rfqs/new?sku=${encodeURIComponent(product.sku)}&sample=1`} className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#141413]/20 bg-white text-[#141413] py-3 px-4 text-xs font-medium hover:bg-[#EAE7E0] transition-colors tabular-figures">
            <PackageCheck className="w-3.5 h-3.5 text-[#8B6B43]" /> Sample ৳{product.samplePrice.toLocaleString()}
          </Link>
        )}
      </div>
    </div>
  );
}
