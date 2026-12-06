'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { useBuyerRfqs } from '../hooks/useRfqs';
import type { RfqStatus } from '../types/quote.types';

type FilterTab = 'ALL' | 'OPEN' | 'UNDER_REVIEW' | 'AWARDED';

const STATUS_BADGE: Record<RfqStatus, { label: string; className: string }> = {
  DRAFT: { label: 'Draft', className: 'bg-surface-secondary text-on-surface-muted' },
  OPEN: { label: 'Open Bidding', className: 'bg-jade-tint text-jade-text' },
  UNDER_REVIEW: { label: 'In Evaluation', className: 'bg-saffron-tint text-saffron-text' },
  AWARDED: { label: 'PO Awarded', className: 'bg-primary text-on-primary' },
  CANCELED: { label: 'Canceled', className: 'bg-coral-tint text-coral-text' },
};

export function BuyerRfqsDashboardView() {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: rfqs = [], isLoading } = useBuyerRfqs(Boolean(activeOrgId));
  const [filter, setFilter] = useState<FilterTab>('ALL');
  const [search, setSearch] = useState('');

  const counts = useMemo(() => {
    const open = rfqs.filter((r) => r.status === 'OPEN').length;
    const review = rfqs.filter((r) => r.status === 'UNDER_REVIEW').length;
    const awarded = rfqs.filter((r) => r.status === 'AWARDED').length;
    const totalQuotes = rfqs.reduce((sum, r) => sum + (r.quoteCount ?? 0), 0);
    const totalLines = rfqs.reduce((sum, r) => sum + (r.lineItemCount ?? r.lineItems?.length ?? 0), 0);
    return { all: rfqs.length, open, review, awarded, totalQuotes, totalLines };
  }, [rfqs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rfqs.filter((rfq) => {
      if (filter !== 'ALL' && rfq.status !== filter) return false;
      if (q && !`${rfq.rfqNumber} ${rfq.title} ${rfq.deliveryCity}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rfqs, filter, search]);

  if (!activeOrgId) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-outline">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm uppercase text-coral-text">
            PROCUREMENT TENDER WORKSPACE
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
            Multi-Line RFQs &amp; Sealed Tenders
          </h1>
          <p className="font-body text-body-md text-on-surface-muted max-w-2xl">
            Manage active BOQ solicitations, monitor sealed supplier bids, and launch side-by-side landed cost comparisons.
          </p>
        </div>
        <Link
          href="/dashboard/rfqs/new"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 hover:bg-primary-hover transition-colors duration-state-change shrink-0"
        >
          <span className="font-label text-label-lg">+ Create Multi-Line RFQ</span>
        </Link>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">OPEN TENDERS</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">{counts.open}</span>
        </div>
        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">BIDS RECEIVED</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">{counts.totalQuotes}</span>
        </div>
        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">TOTAL BOQ LINES</span>
          <span className="font-headline text-headline-md text-on-surface tabular-nums">{counts.totalLines}</span>
        </div>
        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">PO AWARDED</span>
          <span className="font-headline text-headline-md text-primary tabular-nums">{counts.awarded}</span>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="RFQ Status Filter">
          {(
            [
              { id: 'ALL', label: `All (${counts.all})` },
              { id: 'OPEN', label: `Open Bidding (${counts.open})` },
              { id: 'UNDER_REVIEW', label: `In Evaluation (${counts.review})` },
              { id: 'AWARDED', label: `PO Awarded (${counts.awarded})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'px-4 py-2 rounded-full transition-colors duration-state-change cursor-pointer',
                  active
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface hover:border-outline-strong'
                )}
              >
                <span className="font-label text-label-md">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <span
            className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by RFQ # or title..."
            className="w-full h-10 pl-10 pr-3 rounded-sm bg-surface-elevated border border-outline text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      {/* Tender Rows */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
      ) : rfqs.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center flex flex-col items-center gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">No Corporate RFQs Published Yet</h2>
          <p className="font-body text-body-md text-on-surface-muted max-w-md">
            Add verified SKUs to your BOQ basket or upload a CSV bill of quantities to receive itemized vendor bids.
          </p>
          <Link
            href="/dashboard/rfqs/new"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover"
          >
            Create First BOQ RFQ
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-10 text-center font-body text-body-md text-on-surface-muted">
          No RFQs match the selected status or search filter.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((rfq) => {
            const statusCfg = STATUS_BADGE[rfq.status] ?? STATUS_BADGE.OPEN;
            return (
              <article
                key={rfq.id}
                className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-outline-strong transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-label text-label-md px-2.5 py-1 rounded-sm bg-surface-secondary border border-outline text-on-surface tabular-nums">
                      {rfq.rfqNumber}
                    </span>
                    <span className={cn('font-label text-label-md px-2.5 py-1 rounded-full', statusCfg.className)}>
                      {statusCfg.label}
                    </span>
                    {rfq.isSealedBid && (
                      <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface inline-flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">lock</span>
                        Sealed
                      </span>
                    )}
                    <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface-muted">
                      {rfq.incoterms} · {rfq.deliveryCity}
                    </span>
                  </div>

                  <h2 className="font-title text-title-lg text-on-surface">{rfq.title}</h2>

                  <div className="flex flex-wrap items-center gap-5 text-on-surface-muted">
                    <span className="font-body text-body-sm inline-flex items-center gap-1.5 tabular-nums">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">list_alt</span>
                      {rfq.lineItemCount ?? rfq.lineItems?.length ?? 0} BOQ Line Items
                    </span>
                    <span className="font-body text-body-sm inline-flex items-center gap-1.5 tabular-nums">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">format_quote</span>
                      {rfq.quoteCount ?? 0} Vendor Quotes Received
                    </span>
                    <span className="font-body text-body-sm inline-flex items-center gap-1.5 tabular-nums">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">event</span>
                      Closes {new Date(rfq.bidDeadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href={`/dashboard/rfqs/${rfq.id}/quotes`}
                    className={cn(
                      'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 transition-colors duration-state-change',
                      rfq.status === 'UNDER_REVIEW' || (rfq.quoteCount ?? 0) > 0
                        ? 'bg-dark-surface text-on-dark-surface hover:bg-primary'
                        : 'border border-outline bg-surface-elevated text-on-surface hover:border-outline-strong'
                    )}
                  >
                    <span className="font-label text-label-lg">Compare Quotes Matrix ↗</span>
                  </Link>
                  <Link
                    href={`/dashboard/open-rfqs/${rfq.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-elevated px-4 py-2.5 font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change"
                  >
                    Tender Brief
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
