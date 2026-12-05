'use client';

import React from 'react';
import { Percent, Plus, Trash2 } from 'lucide-react';
import type { B2bPolicyConfig } from '@/lib/api/adminPhase7Api';

interface Props {
  form: B2bPolicyConfig;
  onPatch: (updater: (cur: B2bPolicyConfig) => B2bPolicyConfig) => void;
}

export function B2bPolicyBracketsCard({ form, onPatch }: Props) {
  const sum = form.milestoneAdvancePercent + form.milestoneDispatchPercent + form.milestoneGrnPercent;

  const updateTier = (idx: number, key: 'maxAmount' | 'ratePercent', value: number | null) => {
    onPatch((prev) => ({
      ...prev,
      commissionTiers: prev.commissionTiers.map((t, i) => (i === idx ? { ...t, [key]: value } : t)),
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
      <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-on-surface flex items-center gap-1.5">
            <Percent className="h-3.5 w-3.5 text-primary" /> B2B Commission Brackets (PO Subtotal)
          </span>
          <button
            type="button"
            onClick={() =>
              onPatch((p) => ({ ...p, commissionTiers: [{ maxAmount: 250000, ratePercent: 4.0 }, ...p.commissionTiers] }))
            }
            className="text-[11px] font-bold text-primary inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="h-3 w-3" /> Add Tier
          </button>
        </div>
        {form.commissionTiers.map((t, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Uncapped (leave empty)"
              value={t.maxAmount ?? ''}
              onChange={(e) => updateTier(idx, 'maxAmount', e.target.value === '' ? null : Number(e.target.value))}
              className="flex-1 h-8 px-2.5 rounded-lg border border-outline-variant bg-white"
            />
            <span className="text-outline">BDT →</span>
            <input
              type="number"
              step="0.1"
              value={t.ratePercent}
              onChange={(e) => updateTier(idx, 'ratePercent', Number(e.target.value))}
              className="w-20 h-8 px-2 rounded-lg border border-outline-variant bg-white font-bold"
            />
            <span className="font-semibold">%</span>
            {form.commissionTiers.length > 1 && (
              <button
                type="button"
                onClick={() => onPatch((p) => ({ ...p, commissionTiers: p.commissionTiers.filter((_, i) => i !== idx) }))}
                className="text-error p-1 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-on-surface">Default PO Milestone Split (%)</span>
          <span className={`font-bold ${sum === 100 ? 'text-emerald-700' : 'text-error'}`}>Total: {sum}%</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Advance %', key: 'milestoneAdvancePercent' as const },
            { label: 'Dispatch %', key: 'milestoneDispatchPercent' as const },
            { label: 'Final GRN %', key: 'milestoneGrnPercent' as const },
          ].map((item) => (
            <label key={item.key} className="space-y-1">
              <span className="text-[11px] text-on-surface-variant font-semibold">{item.label}</span>
              <input
                type="number"
                min={0}
                max={100}
                value={form[item.key]}
                onChange={(e) => onPatch((p) => ({ ...p, [item.key]: Number(e.target.value) }))}
                className="w-full h-8 px-2.5 rounded-lg border border-outline-variant bg-white font-bold"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
