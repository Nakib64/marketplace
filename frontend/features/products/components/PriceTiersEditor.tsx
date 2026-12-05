'use client';

import React from 'react';
import type { PriceTierItem } from '../types/product.types';

interface PriceTiersEditorProps {
  tiers: Array<Omit<PriceTierItem, 'id'>>;
  unitOfMeasure: string;
  onChange: (next: Array<Omit<PriceTierItem, 'id'>>) => void;
}

export function PriceTiersEditor({ tiers, unitOfMeasure, onChange }: PriceTiersEditorProps) {
  const updateRow = (index: number, patch: Partial<Omit<PriceTierItem, 'id'>>) => {
    onChange(tiers.map((row, idx) => (idx === index ? { ...row, ...patch } : row)));
  };

  const addTier = () => {
    const last = tiers[tiers.length - 1];
    const nextMin = last ? (last.maxQty ? last.maxQty + 1 : last.minQty + 500) : 100;
    const nextPrice = last ? Math.max(1, Math.round(last.unitPrice * 0.9)) : 100;
    onChange([...tiers, { minQty: nextMin, maxQty: null, unitPrice: nextPrice }]);
  };

  return (
    <section className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-headline-sm text-on-surface">3. Bulk MOQ Price Brackets</h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Non-overlapping quantity ranges per {unitOfMeasure} in USD ($).
          </p>
        </div>
        <button
          type="button"
          onClick={addTier}
          className="inline-flex items-center gap-1 rounded-full border border-outline bg-surface-elevated px-3.5 py-1.5 font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer shrink-0"
        >
          + Add Tier
        </button>
      </div>

      <div className="flex flex-col gap-3 tabular-nums">
        {tiers.map((tier, idx) => (
          <div
            key={idx}
            className="grid grid-cols-12 gap-2.5 items-end bg-surface-secondary p-3 rounded-sm border border-outline"
          >
            <div className="col-span-4 flex flex-col gap-1">
              <label className="font-label text-label-sm uppercase text-on-surface-muted">Min Qty</label>
              <input
                type="number"
                min={1}
                value={tier.minQty}
                onChange={(e) => updateRow(idx, { minQty: Number(e.target.value) || 1 })}
                className="w-full h-10 px-2.5 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
            <div className="col-span-4 flex flex-col gap-1">
              <label className="font-label text-label-sm uppercase text-on-surface-muted">Max (+)</label>
              <input
                type="number"
                min={tier.minQty}
                value={tier.maxQty ?? ''}
                placeholder="Open"
                onChange={(e) =>
                  updateRow(idx, { maxQty: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full h-10 px-2.5 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
            <div className="col-span-3 flex flex-col gap-1">
              <label className="font-label text-label-sm uppercase text-on-surface-muted">Unit $ USD</label>
              <input
                type="number"
                min={0.01}
                step="0.01"
                value={tier.unitPrice}
                onChange={(e) => updateRow(idx, { unitPrice: Number(e.target.value) || 1 })}
                className="w-full h-10 px-2.5 rounded-sm bg-surface border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
            <div className="col-span-1 flex justify-end pb-1">
              {tiers.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(tiers.filter((_, i) => i !== idx))}
                  className="p-1.5 rounded-sm text-on-surface-muted hover:text-coral-text cursor-pointer"
                  aria-label="Remove bracket"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
