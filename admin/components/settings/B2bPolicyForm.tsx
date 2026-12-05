'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminB2bPolicyApi, type B2bPolicyConfig } from '@/lib/api/adminPhase7Api';
import { B2bPolicyBracketsCard } from './B2bPolicyBracketsCard';
import { Landmark, Save, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export function B2bPolicyForm() {
  const { data, isLoading, refetch } = useQuery({ queryKey: ['admin-b2b-policy'], queryFn: adminB2bPolicyApi.get });
  const [draft, setDraft] = useState<B2bPolicyConfig | null>(null);
  const [saving, setSaving] = useState(false);

  const form = draft ?? data ?? null;
  const patchForm = (updater: (cur: B2bPolicyConfig) => B2bPolicyConfig) => {
    setDraft((prev) => {
      const base = prev ?? data;
      return base ? updater(base) : prev;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (form.milestoneAdvancePercent + form.milestoneDispatchPercent + form.milestoneGrnPercent !== 100) {
      toast.error('Milestone percentages must equal 100%');
      return;
    }
    setSaving(true);
    try {
      const updated = await adminB2bPolicyApi.update(form);
      setDraft(updated);
      toast.success('Live B2B commission, milestone, and escrow policies saved');
      refetch();
    } catch {
      toast.error('Failed to save B2B platform policies');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !form) {
    return <div className="rounded-2xl border border-outline-variant bg-white p-6 text-xs text-outline">Loading live B2B policies...</div>;
  }

  return (
    <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-outline-variant shadow-xs space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-3">
        <div>
          <h2 className="text-sm font-bold text-on-surface flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-primary" /> Live B2B Order, Milestone &amp; Escrow Engine Configuration
          </h2>
          <p className="text-xs text-on-surface-variant">Immediately controls Purchase Orders, Stripe vs. Corporate ACH/Wire routing, payout gates, and Trust Bank coordinates.</p>
        </div>
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-primary text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
          <Save className="h-3.5 w-3.5" /> Save B2B Rules
        </button>
      </div>

      <B2bPolicyBracketsCard form={form} onPatch={patchForm} />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
        <label className="space-y-1">
          <span className="font-semibold text-on-surface-variant">Stripe Max Order ($ USD)</span>
          <input type="number" value={form.stripeMaxLimit} onChange={(e) => patchForm((p) => ({ ...p, stripeMaxLimit: Number(e.target.value) }))} className="w-full h-8 px-2.5 rounded-lg border border-outline-variant" />
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-on-surface-variant">4-Eyes Payout Threshold ($ USD)</span>
          <input type="number" value={form.highValuePayoutThreshold} onChange={(e) => patchForm((p) => ({ ...p, highValuePayoutThreshold: Number(e.target.value) }))} className="w-full h-8 px-2.5 rounded-lg border border-outline-variant" />
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-on-surface-variant">SLA / Dispute Window (Days)</span>
          <input type="number" value={form.disputeWindowDays} onChange={(e) => patchForm((p) => ({ ...p, disputeWindowDays: Number(e.target.value) }))} className="w-full h-8 px-2.5 rounded-lg border border-outline-variant" />
        </label>
        <label className="flex items-center gap-2 pt-5 font-semibold text-on-surface cursor-pointer">
          <input type="checkbox" checked={form.requireKybBeforePayout} onChange={(e) => patchForm((p) => ({ ...p, requireKybBeforePayout: e.target.checked }))} className="accent-primary" />
          Require Verified KYB for Payouts
        </label>
      </div>

      <div className="rounded-xl bg-surface-container-low border border-outline-variant p-4 space-y-3">
        <p className="font-bold text-on-surface flex items-center gap-1.5">
          <Landmark className="h-3.5 w-3.5 text-primary" /> Escrow Trust Bank Remittance Details (Shown on PO Checkout)
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input value={form.escrowBankName} onChange={(e) => patchForm((p) => ({ ...p, escrowBankName: e.target.value }))} placeholder="Bank Name" className="h-8 px-2.5 rounded-lg border border-outline-variant bg-white" />
          <input value={form.escrowBankBranch} onChange={(e) => patchForm((p) => ({ ...p, escrowBankBranch: e.target.value }))} placeholder="Branch" className="h-8 px-2.5 rounded-lg border border-outline-variant bg-white" />
          <input value={form.escrowBankAccountName} onChange={(e) => patchForm((p) => ({ ...p, escrowBankAccountName: e.target.value }))} placeholder="Account Title" className="h-8 px-2.5 rounded-lg border border-outline-variant bg-white" />
          <input value={form.escrowBankAccountNumber} onChange={(e) => patchForm((p) => ({ ...p, escrowBankAccountNumber: e.target.value }))} placeholder="Account Number" className="h-8 px-2.5 rounded-lg border border-outline-variant bg-white" />
          <input value={form.escrowBankRoutingNumber} onChange={(e) => patchForm((p) => ({ ...p, escrowBankRoutingNumber: e.target.value }))} placeholder="Routing Number" className="h-8 px-2.5 rounded-lg border border-outline-variant bg-white" />
        </div>
      </div>
    </form>
  );
}
