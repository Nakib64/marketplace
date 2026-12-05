'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { Layers, Percent } from 'lucide-react';

export function LiquidityHealth() {
  const { data: liquidity, isLoading } = useQuery({
    queryKey: ['admin-liquidity'],
    queryFn: () => adminAnalyticsApi.getLiquidity(),
  });

  const ratio = liquidity?.solvencyRatio || 100;
  const isHealthy = ratio >= 100;

  return (
    <div className="rounded-md border border-outline bg-surface-elevated p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-outline pb-4 mb-5 gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-on-surface flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            Treasury Solvency &amp; Reserve Buffer
          </h2>
          <p className="font-body text-body-sm text-on-surface-muted mt-0.5">
            Real-time Stripe reserve vs active organization USD balance liabilities
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 tabular-figures">
        <div className="p-4 rounded-sm bg-surface-secondary border border-outline">
          <span className="font-label text-label-sm uppercase text-on-surface-muted block mb-1">
            Total System Balance
          </span>
          <span className="font-headline text-headline-sm text-on-surface">
            {isLoading ? '...' : `$${Number(liquidity?.totalUserBalance || 0).toLocaleString()}`}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted block mt-1">
            Organization &amp; Specialist Wallets
          </span>
        </div>

        <div className="p-4 rounded-sm bg-surface-secondary border border-outline">
          <span className="font-label text-label-sm uppercase text-on-surface-muted block mb-1">
            Gateway Reserve Pool
          </span>
          <span className="font-headline text-headline-sm text-primary">
            {isLoading ? '...' : `$${Number(liquidity?.gatewayReserve || 0).toLocaleString()}`}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted block mt-1">
            Stripe Checkout &amp; Corporate ACH Settlement Pool
          </span>
        </div>

        <div className="p-4 rounded-sm bg-surface-secondary border border-outline">
          <span className="font-label text-label-sm uppercase text-on-surface-muted block mb-1">
            Solvency Coverage Ratio
          </span>
          <div className="flex items-center gap-2">
            <span className={`font-headline text-headline-sm ${isHealthy ? 'text-jade-text' : 'text-coral-text'}`}>
              {isLoading ? '...' : `${Number(ratio).toFixed(1)}%`}
            </span>
            <Percent className="h-4 w-4 text-on-surface-muted" />
          </div>
          <span className="font-body text-body-sm text-on-surface-muted block mt-1">
            Reserve / Liabilities Ratio
          </span>
        </div>
      </div>
    </div>
  );
}
