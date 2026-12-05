'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { useOrdersList } from '../hooks/useOrders';
import type { OrderStatus } from '../types/order.types';

type PoFilterKey = 'ALL' | 'APPROVAL' | 'FUNDING' | 'PRODUCTION' | 'DISPATCHED' | 'COMPLETED' | 'DISPUTED';

const FILTER_MAP: Record<PoFilterKey, OrderStatus[] | null> = {
  ALL: null,
  APPROVAL: ['PENDING_INTERNAL_APPROVAL'],
  FUNDING: ['AWAITING_FUNDING'],
  PRODUCTION: ['FUNDED', 'IN_PRODUCTION'],
  DISPATCHED: ['DISPATCHED', 'PARTIALLY_RECEIVED'],
  COMPLETED: ['COMPLETED'],
  DISPUTED: ['DISPUTED', 'REFUNDED'],
};

const STATUS_STYLE: Record<OrderStatus, { label: string; className: string }> = {
  PENDING_INTERNAL_APPROVAL: { label: 'Awaiting Approval', className: 'bg-coral-tint text-coral-text' },
  AWAITING_FUNDING: { label: 'Awaiting Funding', className: 'bg-saffron-tint text-saffron-text' },
  FUNDED: { label: 'Escrow Funded', className: 'bg-jade-tint text-jade-text' },
  IN_PRODUCTION: { label: 'In Production', className: 'bg-surface-secondary text-on-surface' },
  DISPATCHED: { label: 'Dispatched', className: 'bg-surface-secondary text-primary' },
  PARTIALLY_RECEIVED: { label: 'Partially Received', className: 'bg-saffron-tint text-saffron-text' },
  COMPLETED: { label: 'Completed', className: 'bg-jade-tint text-jade-text' },
  DISPUTED: { label: 'Disputed', className: 'bg-coral-tint text-coral-text' },
  REFUNDED: { label: 'Refunded', className: 'bg-surface-secondary text-on-surface-muted' },
};

export function OrdersListView() {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: orders = [], isLoading } = useOrdersList(Boolean(activeOrgId));
  const [filter, setFilter] = useState<PoFilterKey>('ALL');

  const filtered = useMemo(() => {
    const allowed = FILTER_MAP[filter];
    if (!allowed) return orders;
    return orders.filter((po) => allowed.includes(po.status));
  }, [orders, filter]);

  if (!activeOrgId) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-outline">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm uppercase text-coral-text">
            ESCROW-BACKED FULFILLMENT LEDGER
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Purchase Orders &amp; GRN Ledger
          </h1>
          <p className="font-body text-body-md text-on-surface-muted max-w-2xl">
            Track escrow funding, factory production milestones, challan dispatches, and Goods Receipt Note inspections.
          </p>
        </div>
        <Link
          href="/dashboard/approvals"
          className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-elevated px-5 py-2.5 font-label text-label-lg text-on-surface hover:border-outline-strong transition-colors duration-state-change shrink-0 w-fit"
        >
          Finance Approval Queue →
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="PO Status Filter">
        {(
          [
            { id: 'ALL', label: `All (${orders.length})` },
            { id: 'APPROVAL', label: 'Awaiting Approval' },
            { id: 'FUNDING', label: 'Awaiting Funding' },
            { id: 'PRODUCTION', label: 'In Production' },
            { id: 'DISPATCHED', label: 'Dispatched' },
            { id: 'COMPLETED', label: 'Completed' },
            { id: 'DISPUTED', label: 'Disputed' },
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

      {/* Orders List */}
      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center flex flex-col gap-3">
          <h2 className="font-headline text-headline-sm text-on-surface">No Purchase Orders Yet</h2>
          <p className="font-body text-body-md text-on-surface-muted">
            Award a vendor quote from a BOQ Comparison Matrix or place a direct catalog SKU order.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-10 text-center font-body text-body-md text-on-surface-muted">
          No Purchase Orders in this fulfillment stage.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((po) => {
            const st = STATUS_STYLE[po.status] ?? { label: po.status, className: 'bg-surface-secondary text-on-surface' };
            const isBuyer = po.buyerOrgId === activeOrgId;
            return (
              <article
                key={po.id}
                className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:border-outline-strong transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-label text-label-md px-2.5 py-1 rounded-sm bg-surface-secondary border border-outline text-on-surface tabular-nums">
                      {po.poNumber}
                    </span>
                    <span className={cn('font-label text-label-md px-2.5 py-1 rounded-full', st.className)}>
                      {st.label}
                    </span>
                    <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface-muted">
                      {po.incoterms} {po.deliveryCity}
                    </span>
                    <span className="font-label text-label-md text-on-surface-muted">
                      {isBuyer ? 'Buyer PO' : 'Supplier Fulfillment'}
                    </span>
                  </div>

                  <h2 className="font-title text-title-lg text-on-surface">
                    {po.buyerOrg?.tradeName || po.buyerOrg?.legalName} →{' '}
                    {po.supplierOrg?.tradeName || po.supplierOrg?.legalName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-5 text-on-surface-muted tabular-nums">
                    <span className="font-body text-body-sm">
                      {po._count?.lineItems ?? po.lineItems?.length ?? 0} Line Items
                    </span>
                    <span className="font-body text-body-sm">
                      {po._count?.shipments ?? po.shipments?.length ?? 0} Shipments
                    </span>
                    <span className="font-body text-body-sm">
                      {po._count?.grns ?? po.grns?.length ?? 0} GRNs
                    </span>
                    <span className="font-body text-body-sm">
                      Released ${Number(po.releasedAmount).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-5 shrink-0">
                  <div className="flex flex-col sm:text-right">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">
                      ESCROW TOTAL
                    </span>
                    <span className="font-headline text-headline-sm text-on-surface tabular-nums">
                      ${Number(po.escrowAmount).toLocaleString()}
                    </span>
                  </div>

                  {po.status === 'COMPLETED' && isBuyer ? (
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/orders/${po.id}/review`}
                        className="inline-flex items-center justify-center rounded-full border border-outline bg-surface-elevated text-on-surface px-4 py-2.5 font-label text-label-md hover:border-outline-strong transition-colors duration-state-change"
                      >
                        Rate Supplier ↗
                      </Link>
                      <Link
                        href={`/dashboard/orders/${po.id}`}
                        className="inline-flex items-center justify-center rounded-full bg-dark-surface text-on-dark-surface px-5 py-2.5 font-label text-label-lg hover:bg-primary transition-colors duration-state-change"
                      >
                        Inspect Execution ↗
                      </Link>
                    </div>
                  ) : (
                    <Link
                      href={`/dashboard/orders/${po.id}`}
                      className="inline-flex items-center justify-center rounded-full bg-dark-surface text-on-dark-surface px-5 py-2.5 font-label text-label-lg hover:bg-primary transition-colors duration-state-change"
                    >
                      Inspect Execution ↗
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
