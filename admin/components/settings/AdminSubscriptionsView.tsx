'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminSubscriptionsApi, type AdminSubscriptionPlan } from '@/lib/api/adminPhase7Api';
import { Layers, RefreshCw, Save } from 'lucide-react';
import { toast } from 'sonner';

export function AdminSubscriptionsView() {
  const [drafts, setDrafts] = useState<Record<string, Partial<AdminSubscriptionPlan>>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const plansQ = useQuery({ queryKey: ['admin-sub-plans'], queryFn: adminSubscriptionsApi.listPlans });
  const orgsQ = useQuery({ queryKey: ['admin-sub-orgs'], queryFn: adminSubscriptionsApi.listOrgSubscriptions });

  const setVal = (slug: string, key: keyof AdminSubscriptionPlan, val: number) =>
    setDrafts((prev) => ({ ...prev, [slug]: { ...prev[slug], [key]: val } }));

  const savePlan = async (plan: AdminSubscriptionPlan) => {
    const patch = drafts[plan.slug];
    if (!patch) return;
    setSaving(plan.slug);
    try {
      await adminSubscriptionsApi.updatePlan(plan.slug, patch);
      toast.success(`${plan.name} updated`);
      setDrafts((p) => {
        const next = { ...p };
        delete next[plan.slug];
        return next;
      });
      plansQ.refetch();
    } catch {
      toast.error('Failed to update subscription tier');
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(plansQ.data || []).map((plan) => {
          const d = drafts[plan.slug] || {};
          return (
            <div key={plan.slug} className="rounded-2xl border border-outline-variant bg-white p-5 shadow-2xs space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-outline-variant/60 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-primary" /> {plan.name}
                  </h3>
                  <span className="text-[10px] font-bold text-outline">{plan.slug}</span>
                </div>
                <button disabled={!drafts[plan.slug] || saving === plan.slug} onClick={() => savePlan(plan)} className="px-2.5 py-1 rounded-lg bg-primary text-white font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer">
                  <Save className="h-3 w-3" /> Save
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="text-[10px] text-on-surface-variant font-semibold">Monthly ($ USD)</span>
                  <input type="number" defaultValue={Number(plan.monthlyPrice)} onChange={(e) => setVal(plan.slug, 'monthlyPrice', Number(e.target.value))} className="w-full h-8 px-2 rounded-lg border border-outline-variant" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-on-surface-variant font-semibold">Max Active SKUs (-1 inf)</span>
                  <input type="number" defaultValue={d.maxPublishedSkus ?? plan.maxPublishedSkus} onChange={(e) => setVal(plan.slug, 'maxPublishedSkus', Number(e.target.value))} className="w-full h-8 px-2 rounded-lg border border-outline-variant" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-on-surface-variant font-semibold">Monthly Bid Quota (-1 inf)</span>
                  <input type="number" defaultValue={d.rfqMonthlyBidQuota ?? plan.rfqMonthlyBidQuota} onChange={(e) => setVal(plan.slug, 'rfqMonthlyBidQuota', Number(e.target.value))} className="w-full h-8 px-2 rounded-lg border border-outline-variant" />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] text-on-surface-variant font-semibold">Fee Discount (bps)</span>
                  <input type="number" defaultValue={d.commissionDiscountBps ?? plan.commissionDiscountBps} onChange={(e) => setVal(plan.slug, 'commissionDiscountBps', Number(e.target.value))} className="w-full h-8 px-2 rounded-lg border border-outline-variant" />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-outline-variant bg-white shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-outline-variant">
          <span className="text-xs font-bold text-on-surface">Active Organization Subscriptions ({orgsQ.data?.length || 0})</span>
          <button onClick={() => orgsQ.refetch()} className="flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-container text-on-surface-variant uppercase text-[11px] font-semibold border-b border-outline-variant">
            <tr>
              <th className="py-2.5 px-4">Organization</th>
              <th className="py-2.5 px-4">Plan Tier</th>
              <th className="py-2.5 px-4">Cycle</th>
              <th className="py-2.5 px-4">Invoice</th>
              <th className="py-2.5 px-4">Period End</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {(orgsQ.data || []).map((s) => (
              <tr key={s.id}>
                <td className="py-2.5 px-4 font-bold">{s.organization.tradeName || s.organization.legalName}</td>
                <td className="py-2.5 px-4 font-bold text-primary">{s.plan.name}</td>
                <td className="py-2.5 px-4">{s.billingCycle}</td>
                <td className="py-2.5 px-4 text-outline">{s.invoiceNumber || 'FREE'}</td>
                <td className="py-2.5 px-4">{new Date(s.currentPeriodEnd).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
