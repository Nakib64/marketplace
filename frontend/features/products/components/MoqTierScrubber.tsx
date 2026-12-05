'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PackageCheck, Plus } from 'lucide-react';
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
  const setQty = (next: number) =>
    setSelection({ id: product.id, qty: Math.max(next, product.moq) });

  const tiers = product.priceTiers.length
    ? product.priceTiers
    : [{ minQty: product.moq, maxQty: null, unitPrice: product.basePrice }];
  const maxSlider = Math.max(tiers[tiers.length - 1].minQty * 2, product.moq * 4);
  const step = Math.max(5, Math.round(product.moq / 10));
  const breakdown = computeTierOrderBreakdown(product, qty);
  const activeTierIdx = Math.max(
    1,
    tiers.findIndex((t) => t.minQty === breakdown.activeTier.minQty) + 1
  );

  return (
    <div className="border border-outline rounded-md bg-surface-elevated p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4 border-b border-outline pb-4">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">
          MOQ TIER CALCULATOR
        </span>
        <span className="font-label text-label-md text-primary">
          Tier {activeTierIdx} · {breakdown.savingsPct > 0 ? `Save ${breakdown.savingsPct}%` : 'Standard MOQ'}
        </span>
      </div>

      {/* Clickable Volume Discount Bracket Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {tiers.map((tier) => {
          const isSelected = breakdown.activeTier.minQty === tier.minQty;
          const pct =
            product.basePrice > 0
              ? Math.max(0, Math.round(((product.basePrice - tier.unitPrice) / product.basePrice) * 100))
              : 0;
          return (
            <button
              key={tier.minQty}
              type="button"
              onClick={() => setQty(tier.minQty)}
              className={cn(
                'text-left p-3.5 rounded-sm bg-surface transition-colors duration-state-change cursor-pointer',
                isSelected ? 'border-2 border-primary' : 'border border-outline hover:border-outline-strong'
              )}
            >
              <span className="font-label text-label-sm text-on-surface-muted block tabular-nums">
                {tier.minQty.toLocaleString()}
                {tier.maxQty ? `–${tier.maxQty.toLocaleString()}` : '+'}
              </span>
              <span className="font-title text-title-lg text-on-surface tabular-nums block">
                ${tier.unitPrice.toLocaleString()}
              </span>
              <span
                className={cn(
                  'font-body text-body-sm block',
                  pct > 0 ? 'text-primary' : 'text-on-surface-muted'
                )}
              >
                {pct > 0 ? `Save ${pct}%` : `per ${product.unitOfMeasure}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Quantity Slider + Numeric Input */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <label htmlFor="qty-input" className="font-label text-label-lg text-on-surface">
            Order Quantity ({product.unitOfMeasure}s)
          </label>
          <input
            id="qty-input"
            type="number"
            min={product.moq}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || product.moq)}
            aria-label="Bulk order quantity"
            className="w-32 h-10 px-3 rounded-sm border border-outline bg-surface text-right font-title text-title-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
          />
        </div>
        <input
          type="range"
          min={product.moq}
          max={maxSlider}
          step={step}
          value={Math.min(qty, maxSlider)}
          onChange={(e) => setQty(Number(e.target.value))}
          aria-label="Volume slider"
          className="w-full accent-primary cursor-pointer"
        />
      </div>

      {/* Live USD Subtotal */}
      <div className="pt-4 border-t border-outline flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="font-body text-body-sm text-on-surface-muted">
            Escrow-Protected Subtotal (30% Advance: ${breakdown.advanceEscrow.toLocaleString()})
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            {breakdown.safeQty.toLocaleString()} {product.unitOfMeasure} × $
            {breakdown.unitPrice.toLocaleString()} / {product.unitOfMeasure}
          </span>
        </div>
        <span className="font-headline text-headline-md text-on-surface tabular-nums">
          ${breakdown.subtotal.toLocaleString()}
        </span>
      </div>

      {/* Dual CTAs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={() =>
            addItem({
              productId: product.id,
              slug: product.slug,
              sku: product.sku,
              title: product.title,
              imageUrl: resolveMediaUrl(product.images[0]?.url),
              uom: product.unitOfMeasure,
              moq: product.moq,
              desiredQty: qty,
              targetUnitPrice: breakdown.unitPrice,
            })
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-on-surface text-on-surface px-5 py-3.5 font-label text-label-lg hover:bg-surface-secondary transition-colors duration-state-change cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add to RFQ Basket
        </button>
        <Link
          href={`/dashboard/rfqs/new?sku=${encodeURIComponent(product.sku)}&qty=${qty}`}
          className="flex-1 rounded-full bg-dark-surface text-on-dark-surface px-5 py-3.5 text-center font-label text-label-lg hover:bg-primary transition-colors duration-state-change"
        >
          Issue Direct PO / RFQ
        </Link>
        {product.sampleAvailable && product.samplePrice !== null && (
          <Link
            href={`/dashboard/rfqs/new?sku=${encodeURIComponent(product.sku)}&sample=1`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-outline-strong bg-surface-elevated text-on-surface px-4 py-3.5 font-label text-label-md hover:border-on-surface transition-colors tabular-nums"
          >
            <PackageCheck className="w-4 h-4 text-coral" /> Sample $
            {product.samplePrice.toLocaleString()}
          </Link>
        )}
      </div>

      {/* 3-Step Escrow Micro-Protocol */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-outline text-center">
        <span className="font-body text-body-sm text-on-surface-muted">01 · Escrow Lock</span>
        <span className="font-body text-body-sm text-on-surface-muted">02 · AQL 2.5 GRN</span>
        <span className="font-body text-body-sm text-on-surface-muted">03 · T+1 Settlement</span>
      </div>
    </div>
  );
}
