'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ProductQuickInspectDrawer } from '@/features/home/components/ProductQuickInspectDrawer';
import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { useAuthStore } from '@/stores/useAuthStore';
import { useProducts, usePublicCategories } from '../hooks/useProducts';
import type { ProductSearchParams } from '../types/product.types';
import { mapCatalogProductToShowcase } from '../utils/tierPricing';
import { ProductsFilterBar } from './ProductsFilterBar';
import { ProductStudioCard } from './ProductStudioCard';

export function ProductsCatalogView({
  initialQuery,
  initialCategory,
}: {
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [filters, setFilters] = useState<ProductSearchParams>({
    q: initialQuery,
    category: initialCategory,
    sort: 'featured',
    page: 1,
    limit: 12,
  });
  const [inspected, setInspected] = useState<ShowcaseProduct | null>(null);
  const accountType = useAuthStore((s) => s.getAccountType());
  const isSupplier = accountType === 'SUPPLIER' || accountType === 'BOTH';

  const { data: categories = [], isLoading: loadingCategories } = usePublicCategories();
  const { data, isLoading } = useProducts(filters);
  const updateFilters = (patch: Partial<ProductSearchParams>) =>
    setFilters((prev) => ({ ...prev, ...patch }));
  const items = data?.items || [];
  const pagination = data?.pagination;

  return (
    <div className="bg-surface min-h-screen">
      {/* Editorial Page Header */}
      <section className="border-b border-outline bg-surface py-10 lg:py-12">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="font-label text-label-sm uppercase text-coral-text">
              VERIFIED STUDIO CATALOG
            </p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Factory-Direct B2B SKUs
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Browse audited manufacturer SKUs with fixed tiered MOQ pricing in USD, transparent
              lead times, and escrow protection.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            {isSupplier && (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/dashboard/catalog/manage"
                  className="rounded-full border border-outline-strong bg-surface-elevated px-4 py-2 font-label text-label-md text-on-surface hover:border-on-surface transition-colors"
                >
                  My SKUs
                </Link>
                <Link
                  href="/dashboard/catalog/new"
                  className="rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-md hover:bg-primary-hover transition-colors"
                >
                  + Publish SKU
                </Link>
              </div>
            )}
            {isLoading ? (
              <div className="flex items-center gap-6 shrink-0">
                <div className="h-12 w-24 rounded-sm bg-surface-secondary animate-pulse" />
              </div>
            ) : (
              pagination && (
                <div className="flex items-center gap-6 shrink-0">
                  <div className="flex flex-col">
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">
                      {pagination.total}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-muted">Active SKUs</span>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* Asymmetric 12-Col Layout: Sticky Filter Rail (3 cols) + 3-Col Borderless Catalog (9 cols) */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left (3 cols): Sticky Editorial Filter Rail */}
          <ProductsFilterBar
            filters={filters}
            categories={categories}
            loadingCategories={loadingCategories}
            totalCount={pagination?.total ?? items.length}
            onChange={updateFilters}
          />

          {/* Right (9 cols): Sort Bar + 3-Col Borderless SKU Grid */}
          <div className="lg:col-span-9 flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline">
              <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                Showing {items.length} of {pagination?.total ?? items.length} verified SKUs
              </p>
              <div className="flex items-center gap-3">
                <label
                  htmlFor="catalog-sort"
                  className="font-label text-label-sm uppercase text-on-surface-muted"
                >
                  SORT
                </label>
                <select
                  id="catalog-sort"
                  aria-label="Sort products"
                  value={filters.sort || 'featured'}
                  onChange={(e) =>
                    updateFilters({
                      sort: e.target.value as ProductSearchParams['sort'],
                      page: 1,
                    })
                  }
                  className="h-10 px-4 rounded-full bg-surface-elevated border border-outline text-body-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-0"
                >
                  <option value="featured">Featured SKUs</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price_asc">Price: Low–High</option>
                  <option value="price_desc">Price: High–Low</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="aspect-[4/5] bg-surface-secondary animate-pulse" />
                    <div className="h-4 w-3/4 bg-surface-secondary animate-pulse" />
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-md bg-surface-secondary border border-outline p-12 text-center space-y-4">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  No matching factory SKUs
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted max-w-md mx-auto">
                  Adjust your search keyword, category filter, or MOQ ceiling to browse all active
                  factory lines.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters({ sort: 'featured', page: 1, limit: 12 })}
                  className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary-hover transition-colors cursor-pointer"
                >
                  Reset Catalog Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12 items-start">
                {items.map((product) => (
                  <ProductStudioCard
                    key={product.id}
                    product={product}
                    onQuickInspect={(item) => setInspected(mapCatalogProductToShowcase(item))}
                  />
                ))}
              </div>
            )}

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4 border-t border-outline">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => updateFilters({ page: pagination.page - 1 })}
                  className="rounded-full border border-outline-strong px-5 py-2 font-label text-label-md text-on-surface hover:border-on-surface disabled:opacity-40 cursor-pointer transition-colors"
                >
                  Previous
                </button>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateFilters({ page: pagination.page + 1 })}
                  className="rounded-full border border-outline-strong px-5 py-2 font-label text-label-md text-on-surface hover:border-on-surface disabled:opacity-40 cursor-pointer transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <ProductQuickInspectDrawer product={inspected} onClose={() => setInspected(null)} />
    </div>
  );
}
