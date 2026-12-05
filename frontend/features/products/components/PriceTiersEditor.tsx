'use client';

import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
    <div className="space-y-4 rounded-2xl bg-white border border-[#141413]/10 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-medium text-[#141413]">Bulk MOQ Price Brackets</h2>
          <p className="text-xs text-[#63615B]">Define non-overlapping quantity ranges and per-{unitOfMeasure} rates in BDT.</p>
        </div>
        <button
          type="button"
          onClick={addTier}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/20 px-3.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Tier
        </button>
      </div>

      <div className="space-y-2.5">
        {tiers.map((tier, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2.5 items-end bg-[#FAF9F6] p-3 rounded-xl border border-[#141413]/8">
            <div className="col-span-4 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Min Qty</label>
              <input
                type="number"
                min={1}
                value={tier.minQty}
                onChange={(e) => updateRow(idx, { minQty: Number(e.target.value) || 1 })}
                className="w-full rounded-lg border border-[#141413]/15 bg-white px-2.5 py-2 text-xs tabular-figures"
              />
            </div>
            <div className="col-span-4 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Max Qty (Blank = +)</label>
              <input
                type="number"
                min={tier.minQty}
                value={tier.maxQty ?? ''}
                placeholder="Open"
                onChange={(e) =>
                  updateRow(idx, { maxQty: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full rounded-lg border border-[#141413]/15 bg-white px-2.5 py-2 text-xs tabular-figures"
              />
            </div>
            <div className="col-span-3 space-y-1">
              <label className="text-[11px] font-medium text-[#63615B]">Unit Price (৳)</label>
              <input
                type="number"
                min={0.01}
                step="0.01"
                value={tier.unitPrice}
                onChange={(e) => updateRow(idx, { unitPrice: Number(e.target.value) || 1 })}
                className="w-full rounded-lg border border-[#141413]/15 bg-white px-2.5 py-2 text-xs tabular-figures"
              />
            </div>
            <div className="col-span-1 flex justify-end pb-1">
              {tiers.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(tiers.filter((_, i) => i !== idx))}
                  className="p-1.5 text-[#A63428] hover:bg-white rounded-lg cursor-pointer"
                  aria-label="Remove bracket"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
