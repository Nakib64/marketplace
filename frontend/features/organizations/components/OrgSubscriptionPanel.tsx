'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layers } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/api/apiClient';

interface PlanRow {
  id: string;
  slug: 'FREE' | 'VERIFIED_PRO' | 'ENTERPRISE';
  name: string;
  monthlyPrice: number | string;
  annualPrice: number | string;
  maxPublishedSkus: number;
  commissionDiscountBps: number;
  rfqMonthlyBidQuota: number;
}

export function OrgSubscriptionPanel() {
  const [cycle, setCycle] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [busySlug, setBusySlug] = useState<string | null>(null);

  const plansQ = useQuery({
    queryKey: ['sub-plans'],
    queryFn: () => apiClient.get<PlanRow[]>('/subscriptions/plans').then((r) => r.data),
  });
  const myQ = useQuery({
    queryKey: ['sub-my'],
    queryFn: () =>
      apiClient
        .get<{ activePlan: PlanRow | null; usage: { publishedSkus: number; monthlyBids: number } }>('/subscriptions/my')
        .then((r) => r.data),
  });

  const handleUpgrade = async (planSlug: PlanRow['slug']) => {
    setBusySlug(planSlug);
    try {
      await apiClient.post('/subscriptions/upgrade', { planSlug, billingCycle: cycle, paymentMethod: 'WALLET' });
      toast.success(`Organization plan switched to ${planSlug}`);
      await myQ.refetch();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Plan upgrade requires sufficient organization wallet balance.');
    } finally {
      setBusySlug(null);
    }
  };

  if (!myQ.data) return null;
  const overview = myQ.data;
  const plans = plansQ.data || [];

  return (
    <section className="rounded-2xl border border-[#141413]/8 bg-white p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#141413]/8 pb-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#141413] flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#8B6B43]" /> Supplier Subscription &amp; Quotas
          </h2>
          <p className="text-xs text-[#63615B] mt-1">
            Active Tier: <strong>{overview.activePlan?.name || 'Starter Supplier'}</strong> · Active SKUs:{' '}
            <strong>{overview.usage.publishedSkus}</strong> / {overview.activePlan?.maxPublishedSkus === -1 ? 'Unlimited' : overview.activePlan?.maxPublishedSkus ?? 10} · Monthly RFQ Bids:{' '}
            <strong>{overview.usage.monthlyBids}</strong> / {overview.activePlan?.rfqMonthlyBidQuota === -1 ? 'Unlimited' : overview.activePlan?.rfqMonthlyBidQuota ?? 15}
          </p>
        </div>
        <div className="flex rounded-xl bg-[#F4F3EF] p-1 text-xs font-medium">
          {(['MONTHLY', 'ANNUAL'] as const).map((c) => (
            <button key={c} type="button" onClick={() => setCycle(c)} className={`px-3 py-1 rounded-lg cursor-pointer ${cycle === c ? 'bg-white text-[#141413] shadow-2xs' : 'text-[#63615B]'}`}>
              {c === 'MONTHLY' ? 'Monthly' : 'Annual (2 mo free)'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((p) => {
          const isCurrent = overview.activePlan?.slug === p.slug;
          const price = Number(cycle === 'ANNUAL' ? p.annualPrice : p.monthlyPrice);
          return (
            <div key={p.slug} className={`rounded-xl border p-4 space-y-3 ${isCurrent ? 'border-[#8B6B43] bg-[#F4F3EF]/60' : 'border-[#141413]/10'}`}>
              <div>
                <p className="font-serif text-lg font-medium text-[#141413]">{p.name}</p>
                <p className="text-sm font-semibold text-[#8B6B43] mt-0.5">৳{price.toLocaleString()} / {cycle === 'ANNUAL' ? 'yr' : 'mo'}</p>
              </div>
              <ul className="text-xs text-[#63615B] space-y-1">
                <li>Max SKUs: {p.maxPublishedSkus < 0 ? 'Unlimited' : p.maxPublishedSkus}</li>
                <li>Monthly RFQ Bids: {p.rfqMonthlyBidQuota < 0 ? 'Unlimited' : p.rfqMonthlyBidQuota}</li>
                <li>Escrow Fee Discount: {p.commissionDiscountBps} bps</li>
              </ul>
              <Button type="button" variant={isCurrent ? 'outline' : 'primary'} disabled={isCurrent} isLoading={busySlug === p.slug} onClick={() => handleUpgrade(p.slug)} className="w-full">
                {isCurrent ? 'Current Plan' : 'Activate via Org Wallet'}
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
