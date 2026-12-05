'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchB2bAnalyticsSummary } from '@/lib/api/adminApi';
import { Building2, CheckCircle2, FileCheck2, Package, ShieldCheck, Wallet } from 'lucide-react';

export function B2bReconciliationPanel() {
  const { data } = useQuery({
    queryKey: ['admin-analytics-b2b-summary'],
    queryFn: fetchB2bAnalyticsSummary,
  });

  if (!data) return null;

  const cards = [
    {
      label: 'B2B Purchase Order GMV',
      value: `$${data.b2bGmv.toLocaleString()}`,
      sub: `Fees realized: $${data.b2bPlatformFees.toLocaleString()}`,
      icon: Building2,
    },
    {
      label: 'Active PO Escrow Held',
      value: `$${data.activePoEscrowHeld.toLocaleString()}`,
      sub: `Bank verified inflows: $${data.verifiedBankInflows.toLocaleString()}`,
      icon: ShieldCheck,
    },
    {
      label: 'Org Corporate Wallets',
      value: `$${data.organizationWalletTotal.toLocaleString()}`,
      sub: `Pending payouts: $${data.pendingWithdrawalLiabilities.toLocaleString()}`,
      icon: Wallet,
    },
    {
      label: 'Compliance & Catalog Health',
      value: `${data.verifiedOrgsCount} Verified Orgs`,
      sub: `${data.pendingKybCount} KYB pending · ${data.pendingProofsCount} slips · ${data.activeSkusCount} SKUs · ${data.openRfqsCount} RFQs`,
      icon: Package,
    },
  ];

  return (
    <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-5 tabular-figures">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-4">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4.5 w-4.5 text-primary" />
          <h3 className="font-headline text-headline-sm text-on-surface">
            B2B Escrow Reconciliation Panel
          </h3>
        </div>
        <span className="inline-flex items-center gap-1 font-label text-label-md px-3 py-1 rounded-full bg-jade-tint text-jade-text">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Ledger Variance: ${data.ledgerVariance.toLocaleString()}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-sm border border-outline bg-surface-secondary p-4 space-y-1.5">
              <div className="flex items-center justify-between font-label text-label-sm uppercase text-on-surface-muted">
                <span>{c.label}</span>
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <p className="font-headline text-headline-sm text-on-surface">{c.value}</p>
              <p className="font-body text-body-sm text-on-surface-muted">{c.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
