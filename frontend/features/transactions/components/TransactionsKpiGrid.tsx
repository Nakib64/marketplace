import React from 'react';
import { TransactionsMetrics } from '../types/transactionTypes';

interface TransactionsKpiGridProps {
  metrics: TransactionsMetrics;
}

export const TransactionsKpiGrid: React.FC<TransactionsKpiGridProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">TOTAL VOLUME</span>
          <span className="material-symbols-outlined text-[18px] text-on-surface-muted" aria-hidden="true">account_balance</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-sm text-on-surface tabular-nums">
            ${metrics.totalSettledUsdc.toLocaleString()}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            {metrics.settledCount} Payments · {metrics.disputesCount} Disputes
          </span>
        </div>
      </div>

      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">FEE SAVINGS</span>
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">savings</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-sm text-primary tabular-nums">
            ${metrics.gasSavedUsd.toLocaleString()}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            {metrics.gaslessRelayCount} fee-free relays
          </span>
        </div>
      </div>

      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">PENDING APPROVALS</span>
          <span className="material-symbols-outlined text-[18px] text-saffron" aria-hidden="true">hourglass_top</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-sm text-on-surface tabular-nums">
            {metrics.pendingMempoolCount} In Progress
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">Escrow protected settlement</span>
        </div>
      </div>

      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">INVOICES &amp; RECEIPTS</span>
          <span className="material-symbols-outlined text-[18px] text-jade-text" aria-hidden="true">receipt_long</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-headline text-headline-sm text-on-surface tabular-nums">
            {metrics.ipfsPinnedPct}% Pinned
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">Verified payment audit trail</span>
        </div>
      </div>
    </div>
  );
};
