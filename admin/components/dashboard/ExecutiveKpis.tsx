'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { TrendingUp, DollarSign, ShieldAlert, Wallet } from 'lucide-react';

export function ExecutiveKpis() {
  const { data: treasury, isLoading } = useQuery({
    queryKey: ['admin-treasury'],
    queryFn: () => adminAnalyticsApi.getTreasury('30d'),
  });

  const kpis = [
    {
      label: 'GROSS ESCROW VOLUME (GMV)',
      value: treasury ? `$${Number(treasury.grossVolume || 0).toLocaleString()}` : '$0',
      change: '+14.2% this month',
      subtext: 'Cumulative contracts',
      icon: TrendingUp,
      progress: '78%',
      accent: 'text-on-surface',
    },
    {
      label: 'PLATFORM NET REVENUE (10%)',
      value: treasury ? `$${Number(treasury.netRevenue || 0).toLocaleString()}` : '$0',
      change: 'Captured upon settlement',
      subtext: 'Auto commission',
      icon: DollarSign,
      progress: '62%',
      accent: 'text-primary',
    },
    {
      label: 'ACTIVE ESCROW (TVL)',
      value: treasury ? `$${Number(treasury.activeEscrowTvl || 0).toLocaleString()}` : '$0',
      change: 'Protected in locked vaults',
      subtext: 'Active milestones',
      icon: Wallet,
      progress: '85%',
      accent: 'text-jade-text',
    },
    {
      label: 'PENDING PAYOUT LIABILITY',
      value: treasury ? `$${Number(treasury.pendingWithdrawalLiability || 0).toLocaleString()}` : '$0',
      change: 'Awaiting Stripe / ACH',
      subtext: 'Disbursement queue',
      icon: ShieldAlert,
      progress: '40%',
      accent: 'text-coral-text',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-figures">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon;
        return (
          <div
            key={idx}
            className="rounded-md bg-surface-elevated p-5 border border-outline flex flex-col justify-between hover:border-outline-strong transition-colors duration-150"
          >
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                {kpi.label}
              </span>
              <div className="w-8 h-8 rounded-sm bg-surface-secondary flex items-center justify-center text-primary">
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-1">
                {isLoading ? (
                  <div className="h-8 w-28 animate-pulse rounded bg-surface-secondary" />
                ) : (
                  <span className={`font-headline text-headline-md ${kpi.accent}`}>{kpi.value}</span>
                )}
              </div>
              <div className="mt-1 flex items-center justify-between font-body text-body-sm">
                <span className="text-primary font-semibold">{kpi.change}</span>
                <span className="text-on-surface-muted">{kpi.subtext}</span>
              </div>
            </div>

            <div className="w-full bg-surface-secondary h-1.5 rounded-full mt-3 overflow-hidden">
              <div className="bg-primary h-full rounded-full transition-all duration-300" style={{ width: kpi.progress }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
