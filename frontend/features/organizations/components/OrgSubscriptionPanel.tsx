'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/lib/api/apiClient';
import { cn } from '@/lib/utils';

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
    <section className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline pb-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-sm text-on-surface">
            Organization Plan &amp; Escrow Fee Tier
          </h2>
          <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
            Active Tier: <strong className="text-on-surface">{overview.activePlan?.name || 'Starter Supplier'}</strong> ·{' '}
            SKUs: <strong>{overview.usage.publishedSkus}</strong> /{' '}
            {overview.activePlan?.maxPublishedSkus === -1 ? 'Unlimited' : overview.activePlan?.maxPublishedSkus ?? 10} ·{' '}
            Monthly RFQ Bids: <strong>{overview.usage.monthlyBids}</strong> /{' '}
            {overview.activePlan?.rfqMonthlyBidQuota === -1 ? 'Unlimited' : overview.activePlan?.rfqMonthlyBidQuota ?? 15}
          </p>
        </div>

        <div className="flex rounded-full bg-surface-secondary p-1 border border-outline shrink-0">
          {(['MONTHLY', 'ANNUAL'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCycle(c)}
              className={cn(
                'px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer',
                cycle === c ? 'bg-dark-surface text-on-dark-surface' : 'text-on-surface-muted hover:text-on-surface'
              )}
            >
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
            <div
              key={p.slug}
              className={cn(
                'p-5 rounded-sm flex flex-col justify-between gap-4',
                isCurrent ? 'border-2 border-primary bg-surface-elevated' : 'border border-outline bg-surface'
              )}
            >
              <div className="flex flex-col gap-1.5">
                <span className={cn('font-title text-title-lg', isCurrent ? 'text-primary' : 'text-on-surface')}>
                  {p.name}
                </span>
                <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                  ${price.toLocaleString()} / {cycle === 'ANNUAL' ? 'yr' : 'mo'}
                </span>
                <ul className="font-body text-body-sm text-on-surface-muted flex flex-col gap-1 pt-2">
                  <li>Max SKUs: {p.maxPublishedSkus < 0 ? 'Unlimited' : p.maxPublishedSkus}</li>
                  <li>Monthly RFQ Bids: {p.rfqMonthlyBidQuota < 0 ? 'Unlimited' : p.rfqMonthlyBidQuota}</li>
                  <li>Escrow Fee Discount: {p.commissionDiscountBps} bps</li>
                </ul>
              </div>
              <Button
                type="button"
                variant={isCurrent ? 'outline' : 'secondary'}
                disabled={isCurrent}
                isLoading={busySlug === p.slug}
                onClick={() => handleUpgrade(p.slug)}
                className="w-full"
              >
                {isCurrent ? 'Current Active Plan' : 'Activate via Org Wallet'}
              </Button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
