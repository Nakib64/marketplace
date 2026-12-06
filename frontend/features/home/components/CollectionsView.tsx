'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { usePublicCategories } from '@/features/products/hooks/useProducts';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { cn, formatCurrency } from '@/lib/utils';

type SortOrder = 'featured' | 'price_asc' | 'price_desc' | 'moq_asc' | 'skus_desc';

export function CollectionsView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string>('ALL');
  const [maxMoq, setMaxMoq] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');

  const { data: categories = [], isLoading } = usePublicCategories();

  const totalLiveSkus = useMemo(
    () => categories.reduce((sum, c) => sum + (c._count?.catalogProducts ?? 0), 0),
    [categories]
  );

  const filteredCollections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const moqLimit = maxMoq ? Number(maxMoq) : null;

    const filtered = categories.filter((cat) => {
      if (selectedSlug !== 'ALL' && cat.slug !== selectedSlug) return false;
      const minMoq = cat.minMoq ?? 1;
      if (moqLimit && moqLimit > 0 && minMoq > moqLimit) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        (cat.headline || '').toLowerCase().includes(q) ||
        (cat.description || '').toLowerCase().includes(q) ||
        (cat.specs || []).some((s) => s.toLowerCase().includes(q)) ||
        (cat.subCategories || []).some((sub) => sub.name.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (a.startingPriceUsd ?? Number.MAX_SAFE_INTEGER) - (b.startingPriceUsd ?? Number.MAX_SAFE_INTEGER);
      }
      if (sortBy === 'price_desc') {
        return (b.startingPriceUsd ?? -1) - (a.startingPriceUsd ?? -1);
      }
      if (sortBy === 'moq_asc') {
        return (a.minMoq ?? 1) - (b.minMoq ?? 1);
      }
      if (sortBy === 'skus_desc') {
        return (b._count?.catalogProducts ?? 0) - (a._count?.catalogProducts ?? 0);
      }
      return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
    });
  }, [categories, searchQuery, selectedSlug, maxMoq, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSlug('ALL');
    setMaxMoq('');
    setSortBy('featured');
  };

  return (
    <div className="bg-surface min-h-screen">
      {/* Editorial Page Header — aligned identically with Catalog */}
      <section className="border-b border-outline bg-surface py-10 lg:py-12">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="font-label text-label-sm uppercase text-coral-text">
              CURATED WHOLESALE COLLECTIONS
            </p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Industrial Sourcing Collections
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Browse audited factory collections across corrugated packaging, export textiles, CNC
              hardware, safety PPE, and turnkey workspace engineering — all priced transparently in
              USD.
            </p>
          </div>
          {isLoading ? (
            <div className="flex items-center gap-6 shrink-0">
              <div className="h-12 w-20 rounded-sm bg-surface-secondary animate-pulse" />
              <div className="h-12 w-20 rounded-sm bg-surface-secondary animate-pulse" />
            </div>
          ) : (
            <div className="flex items-center gap-6 shrink-0">
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {categories.length}
                </span>
                <span className="font-body text-body-sm text-on-surface-muted">Verticals</span>
              </div>
              <div className="flex flex-col pl-6 border-l border-outline">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {totalLiveSkus}
                </span>
                <span className="font-body text-body-sm text-on-surface-muted">Active SKUs</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Asymmetric 12-Col Layout: Sticky Filter Rail (3 cols) + 3-Col Borderless Collection Grid (9 cols) */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left (3 cols): Sticky Editorial Filter Rail matching ProductsFilterBar */}
          <aside className="lg:col-span-3 lg:sticky lg:top-[104px] flex flex-col gap-6 border-t border-outline pt-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="collections-search"
                className="font-label text-label-sm uppercase text-on-surface-muted"
              >
                SEARCH COLLECTIONS
              </label>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  id="collections-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Material, ISO spec, or mill..."
                  className="w-full h-11 pl-10 pr-3 rounded-sm bg-surface-elevated border border-outline text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-outline">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                VERTICALS
              </span>
              {isLoading ? (
                <div className="flex flex-col gap-2">
                  {[0, 1, 2, 3, 4, 5].map((idx) => (
                    <div key={idx} className="h-9 rounded-sm bg-surface-secondary animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-1" role="tablist" aria-label="Collection verticals">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedSlug === 'ALL'}
                    onClick={() => setSelectedSlug('ALL')}
                    className={cn(
                      'text-left py-2 px-3 rounded-sm transition-colors duration-state-change cursor-pointer',
                      selectedSlug === 'ALL'
                        ? 'bg-dark-surface text-on-dark-surface'
                        : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
                    )}
                  >
                    <span className="font-label text-label-md">
                      All Collections ({categories.length})
                    </span>
                  </button>
                  {categories.map((cat) => {
                    const selected = selectedSlug === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSelectedSlug(cat.slug)}
                        className={cn(
                          'text-left py-2 px-3 rounded-sm transition-colors duration-state-change cursor-pointer flex items-center justify-between gap-2',
                          selected
                            ? 'bg-dark-surface text-on-dark-surface'
                            : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
                        )}
                      >
                        <span className="font-label text-label-md truncate">{cat.name}</span>
                        <span className="font-label text-label-sm opacity-75 tabular-nums shrink-0">
                          {cat._count?.catalogProducts ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5 pt-4 border-t border-outline">
              <label
                htmlFor="collections-max-moq"
                className="font-label text-label-sm uppercase text-on-surface-muted"
              >
                MAX STARTING MOQ (UNITS)
              </label>
              <input
                id="collections-max-moq"
                type="number"
                min="1"
                value={maxMoq}
                onChange={(e) => setMaxMoq(e.target.value)}
                placeholder="e.g. 500"
                className="w-full h-10 px-3 rounded-sm bg-surface-elevated border border-outline text-body-sm tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>

            <div className="pt-4 border-t border-outline flex flex-col gap-2.5">
              <Link
                href="/dashboard/catalog"
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md hover:bg-primary-hover transition-colors"
              >
                Open Full Catalog ↗
              </Link>
              <Link
                href="/dashboard/rfqs/new"
                className="inline-flex items-center justify-center rounded-full border border-outline-strong text-on-surface px-5 py-2.5 font-label text-label-md hover:border-on-surface transition-colors"
              >
                Launch Custom BOQ RFQ
              </Link>
            </div>
          </aside>

          {/* Right (9 cols): Sort Bar + 3-Col Borderless Collection Cards */}
          <div className="lg:col-span-9 flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline">
              <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                {isLoading
                  ? 'Loading verified collections...'
                  : `Showing ${filteredCollections.length} of ${categories.length} verified collections`}
              </p>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="collections-sort"
                  className="font-label text-label-sm uppercase text-on-surface-muted"
                >
                  SORT
                </label>
                <select
                  id="collections-sort"
                  aria-label="Sort collections"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOrder)}
                  className="h-10 px-4 rounded-full bg-surface-elevated border border-outline text-body-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                >
                  <option value="featured">Featured Verticals</option>
                  <option value="skus_desc">Most Active SKUs</option>
                  <option value="price_asc">Starting Price: Low–High</option>
                  <option value="price_desc">Starting Price: High–Low</option>
                  <option value="moq_asc">Lowest MOQ First</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="aspect-[4/5] bg-surface-secondary animate-pulse" />
                    <div className="flex justify-between gap-2">
                      <div className="h-3 w-24 bg-surface-secondary animate-pulse" />
                      <div className="h-3 w-16 bg-surface-secondary animate-pulse" />
                    </div>
                    <div className="h-5 w-4/5 bg-surface-secondary animate-pulse" />
                    <div className="h-3.5 w-3/4 bg-surface-secondary animate-pulse" />
                    <div className="h-5 w-full border-t border-outline pt-2 bg-surface-secondary/50 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : filteredCollections.length === 0 ? (
              <div className="rounded-md bg-surface-secondary border border-outline p-12 text-center space-y-4">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  No matching sourcing collections
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted max-w-md mx-auto">
                  Adjust your keyword search, vertical selection, or MOQ ceiling to view all active
                  mill verticals.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  Reset Collection Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 items-start">
                {filteredCollections.map((col, idx) => {
                  const skuCount = col._count?.catalogProducts ?? 0;
                  const specsLine =
                    col.specs && col.specs.length > 0
                      ? col.specs.join(' · ')
                      : col.description || `${col.subCategories?.length ?? 0} factory subcategories`;
                  const colIndex = String(col.displayOrder || idx + 1).padStart(2, '0');
                  const unitLabel = col.unit || 'unit';

                  return (
                    <article key={col.id} className="flex flex-col gap-3.5 group">
                      <div className="relative aspect-[4/5] w-full bg-surface-secondary overflow-hidden">
                        <Link
                          href={`/dashboard/catalog?category=${encodeURIComponent(col.slug)}`}
                          className="block w-full h-full"
                        >
                          <Image
                            src={resolveMediaUrl(col.imageUrl)}
                            alt={col.headline || col.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover group-hover:scale-[1.03] transition-transform duration-state-change"
                          />
                        </Link>

                        <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface-elevated border border-outline font-label text-label-md text-on-surface tabular-nums">
                          {skuCount} {skuCount === 1 ? 'Live SKU' : 'Live SKUs'}
                        </span>

                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 transition-all duration-150">
                          <Link
                            href={`/dashboard/catalog?category=${encodeURIComponent(col.slug)}`}
                            className="px-3 py-1.5 rounded-full bg-surface-elevated border border-outline-strong font-label text-label-md text-on-surface hover:border-on-surface cursor-pointer"
                          >
                            Browse SKUs
                          </Link>
                          <Link
                            href={`/dashboard/rfqs/new?category=${encodeURIComponent(col.slug)}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-dark-surface text-on-dark-surface font-label text-label-md hover:bg-primary cursor-pointer transition-colors"
                          >
                            <Plus className="w-3 h-3" /> Start RFQ
                          </Link>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums truncate">
                            COL-{colIndex} · {col.name}
                          </span>
                          <span className="font-label text-label-sm uppercase text-jade-text shrink-0">
                            KYB Audited
                          </span>
                        </div>

                        <Link
                          href={`/dashboard/catalog?category=${encodeURIComponent(col.slug)}`}
                          className="hover:text-primary transition-colors duration-state-change"
                        >
                          <h2 className="font-title text-title-md text-on-surface line-clamp-2">
                            {col.headline || col.name}
                          </h2>
                        </Link>

                        <p className="font-body text-body-sm text-on-surface-muted truncate">
                          {specsLine}
                        </p>

                        <div className="pt-2 mt-1 border-t border-outline flex items-baseline justify-between gap-2 tabular-nums">
                          <span className="font-title text-title-md text-on-surface">
                            {typeof col.startingPriceUsd === 'number' ? (
                              <>
                                {formatCurrency(col.startingPriceUsd)}{' '}
                                <span className="font-body text-body-sm text-on-surface-muted font-normal">
                                  / {unitLabel}
                                </span>
                              </>
                            ) : (
                              <span className="font-body text-body-sm text-on-surface-muted font-normal">
                                Custom BOQ Pricing
                              </span>
                            )}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-muted">
                            MOQ {(col.minMoq ?? 1).toLocaleString()}+
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
