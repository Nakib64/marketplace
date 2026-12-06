'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePublicCategories } from '@/features/products/hooks/useProducts';
import type { Incoterms } from '@/features/products/types/product.types';
import { usePublicRfqs } from '../hooks/useRfqs';
import type { RfqSearchParams } from '../types/rfq.types';

export function OpenRfqsDirectoryView() {
  const [filters, setFilters] = useState<RfqSearchParams>({
    sort: 'deadline_asc',
    page: 1,
    limit: 12,
  });
  const { data: categories = [] } = usePublicCategories();
  const { data, isLoading } = usePublicRfqs(filters);
  const rfqs = data?.items || [];

  return (
    <div className="bg-surface min-h-screen">
      {/* Editorial Header + Tender Pipeline Strip */}
      <section className="border-b border-outline bg-surface py-10 lg:py-12">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="font-label text-label-sm uppercase text-coral-text">
              SEALED B2B SOURCING TENDERS
            </p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Multi-Line BOQ RFQs
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Verified institutional buyers soliciting itemized factory quotes across packaging,
              textiles, CNC hardware, and corporate furnishings.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 shrink-0">
            <div className="flex flex-col">
              <span className="font-headline text-headline-md text-on-surface tabular-nums">
                {data?.pagination?.total ?? rfqs.length}
              </span>
              <span className="font-body text-body-sm text-on-surface-muted">Open Tenders</span>
            </div>
            <div className="w-px h-10 bg-outline" />
            <Link
              href="/dashboard/rfqs/new"
              className="rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change"
            >
              Post New BOQ RFQ ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Split Procurement Tender Board: Sticky Filter Rail (3 cols) + Tender Ledger (9 cols) */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left (3 cols): Sticky Filter Rail */}
          <aside className="lg:col-span-3 lg:sticky lg:top-[104px] flex flex-col gap-6 border-t border-outline pt-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="rfq-search"
                className="font-label text-label-sm uppercase text-on-surface-muted"
              >
                SEARCH TENDERS
              </label>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  id="rfq-search"
                  type="search"
                  value={filters.q || ''}
                  onChange={(e) => setFilters({ ...filters, q: e.target.value || undefined, page: 1 })}
                  placeholder="Tender #, item, or city..."
                  className="w-full h-11 pl-10 pr-3 rounded-sm bg-surface-elevated border border-outline text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-outline">
              <label
                htmlFor="rfq-cat"
                className="font-label text-label-sm uppercase text-on-surface-muted"
              >
                SECTOR CATEGORY
              </label>
              <select
                id="rfq-cat"
                value={filters.category || ''}
                onChange={(e) =>
                  setFilters({ ...filters, category: e.target.value || undefined, page: 1 })
                }
                className="w-full h-10 px-3 rounded-sm bg-surface-elevated border border-outline text-body-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-outline">
              <label
                htmlFor="rfq-incoterms"
                className="font-label text-label-sm uppercase text-on-surface-muted"
              >
                INCOTERMS
              </label>
              <select
                id="rfq-incoterms"
                value={filters.incoterms || ''}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    incoterms: e.target.value ? (e.target.value as Incoterms) : undefined,
                    page: 1,
                  })
                }
                className="w-full h-10 px-3 rounded-sm bg-surface-elevated border border-outline text-body-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              >
                <option value="">All Incoterms</option>
                <option value="EXW">EXW</option>
                <option value="FOB">FOB</option>
                <option value="CIF">CIF</option>
                <option value="DDP">DDP</option>
              </select>
            </div>

            <div className="pt-4 border-t border-outline">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="font-label text-label-md text-on-surface">
                  Verified Buyer Only
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(filters.verifiedBuyerOnly)}
                  onChange={() =>
                    setFilters({
                      ...filters,
                      verifiedBuyerOnly: filters.verifiedBuyerOnly ? undefined : true,
                      page: 1,
                    })
                  }
                  className="rounded border-outline-strong text-primary accent-primary"
                />
              </label>
            </div>
          </aside>

          {/* Right (9 cols): Editorial Tender Ledger */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-outline">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                ACTIVE SEALED TENDERS
              </span>
              <select
                aria-label="Sort RFQs"
                value={filters.sort || 'deadline_asc'}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    sort: e.target.value as RfqSearchParams['sort'],
                    page: 1,
                  })
                }
                className="h-10 px-4 rounded-full bg-surface-elevated border border-outline text-body-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              >
                <option value="deadline_asc">Deadline: Soonest</option>
                <option value="newest">Newest Published</option>
              </select>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="h-28 bg-surface-secondary animate-pulse" />
                ))}
              </div>
            ) : rfqs.length === 0 ? (
              <div className="rounded-md bg-surface-secondary border border-outline p-12 text-center space-y-3">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  No Open Corporate Tenders Matching Filter
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Check back shortly or clear your category filter to view all live RFQs.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-outline border-b border-outline">
                {rfqs.map((rfq) => (
                  <article
                    key={rfq.id}
                    className="py-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6"
                  >
                    <div className="flex flex-col gap-2.5 max-w-xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-label text-label-md px-3 py-1 rounded-full border border-outline-strong text-on-surface tabular-nums">
                          {rfq.rfqNumber}
                        </span>
                        <span className="font-label text-label-sm uppercase text-primary">
                          {rfq.status}
                        </span>
                        {rfq.isSealedBid && (
                          <span className="font-label text-label-sm inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface-muted">
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              lock
                            </span>
                            Sealed Bid
                          </span>
                        )}
                      </div>
                      <Link
                        href={`/dashboard/open-rfqs/${rfq.slug}`}
                        className="hover:text-primary transition-colors duration-state-change"
                      >
                        <h2 className="font-headline text-headline-sm text-on-surface">
                          {rfq.title}
                        </h2>
                      </Link>
                      <p className="font-body text-body-sm text-on-surface-muted">
                        Delivery: {rfq.deliveryCity} · Incoterms: {rfq.incoterms} ·{' '}
                        {rfq.buyerOrg?.tradeName || rfq.buyerOrg?.legalName}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 shrink-0">
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm uppercase text-on-surface-muted">
                          ITEMS
                        </span>
                        <span className="font-title text-title-md text-on-surface tabular-nums">
                          {rfq.lineItemCount ?? rfq.lineItems.length} Lines
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm uppercase text-on-surface-muted">
                          QUOTES
                        </span>
                        <span className="font-title text-title-md text-on-surface tabular-nums">
                          {rfq.quoteCount ?? 0} Bids
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm uppercase text-on-surface-muted">
                          DEADLINE
                        </span>
                        <span className="font-title text-title-md text-coral-text tabular-nums">
                          {new Date(rfq.bidDeadline).toLocaleDateString()}
                        </span>
                      </div>
                      <Link
                        href={`/dashboard/open-rfqs/${rfq.slug}`}
                        className="rounded-full bg-dark-surface text-on-dark-surface px-5 py-2.5 hover:bg-primary transition-colors duration-state-change font-label text-label-md"
                      >
                        Inspect BOQ ↗
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
