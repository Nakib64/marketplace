'use client';

import React from 'react';
import { useHomepageCms } from '@/features/home/hooks/useHomepageCms';
import { formatCurrency } from '@/lib/utils';

export function ProcurementMetrics() {
  const { data: cms, isLoading } = useHomepageCms();

  const live = cms?.liveStats;
  const items = live
    ? [
        { value: `${live.totalActiveSkus}`, label: 'Active Catalog SKUs' },
        { value: `${live.verifiedSuppliersCount}`, label: 'KYB Audited Mills' },
        { value: `${live.openRfqsCount}`, label: 'Open Sealed RFQs' },
        { value: `${live.completedOrdersCount}`, label: 'Tracked Purchase Orders' },
        { value: formatCurrency(live.totalEscrowVolumeUsd), label: 'USD Escrow PO Volume' },
        ...(cms?.metrics?.slice(0, 2).map((m) => ({ value: m.value, label: m.label })) || []),
      ]
    : cms?.metrics?.map((m) => ({ value: m.value, label: m.label })) || [];

  if (isLoading) {
    return (
      <section
        aria-label="Loading procurement metrics"
        className="bg-surface-secondary border-b border-outline py-5 px-5 lg:px-10"
      >
        <div className="max-w-[1360px] mx-auto flex items-center gap-8 overflow-hidden">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-5 w-40 rounded bg-surface-elevated animate-pulse shrink-0" />
          ))}
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return null;
  }

  const renderTrack = (ariaHidden = false) => (
    <div className="flex items-center gap-10 pr-10 shrink-0" aria-hidden={ariaHidden}>
      {items.map((item) => (
        <React.Fragment key={item.label}>
          <div className="flex items-center gap-3">
            <span className="font-title text-title-md text-on-surface tabular-nums">{item.value}</span>
            <span className="font-body text-body-md text-on-surface-muted">{item.label}</span>
          </div>
          <span className="text-outline-strong" aria-hidden="true">
            /
          </span>
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <section
      aria-label="Trusted procurement metrics marquee"
      className="bg-surface-secondary border-b border-outline overflow-hidden py-5"
    >
      <div className="marquee-track items-center">
        {renderTrack(false)}
        {renderTrack(true)}
      </div>
    </section>
  );
}
