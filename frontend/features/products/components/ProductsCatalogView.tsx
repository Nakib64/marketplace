'use client';

import React, { useState } from 'react';
import { ProductQuickInspectDrawer } from '@/features/home/components/ProductQuickInspectDrawer';
import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { useProducts, usePublicCategories } from '../hooks/useProducts';
import type { ProductSearchParams } from '../types/product.types';
import { mapCatalogProductToShowcase } from '../utils/tierPricing';
import { ProductsFilterBar } from './ProductsFilterBar';
import { ProductStudioCard } from './ProductStudioCard';

export function ProductsCatalogView({ initialQuery, initialCategory }: { initialQuery?: string; initialCategory?: string }) {
  const [filters, setFilters] = useState<ProductSearchParams>({
    q: initialQuery, category: initialCategory, sort: 'featured', page: 1, limit: 16,
  });
  const [inspected, setInspected] = useState<ShowcaseProduct | null>(null);

  const { data: categories = [] } = usePublicCategories();
  const { data, isLoading } = useProducts(filters);
  const updateFilters = (patch: Partial<ProductSearchParams>) => setFilters((prev) => ({ ...prev, ...patch }));
  const items = data?.items || [];
  const pagination = data?.pagination;

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-10">
        <header className="space-y-3 border-b border-[#141413]/8 pb-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B6B43]">Verified Studio Catalog</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#141413] tracking-tight">Factory-Direct B2B SKUs</h1>
            {pagination && <p className="text-xs text-[#63615B] tabular-figures">Showing {items.length} of {pagination.total} active SKUs</p>}
          </div>
        </header>

        <ProductsFilterBar filters={filters} categories={categories} onChange={updateFilters} />

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[4/5] rounded-2xl bg-[#F4F3EF] animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-[#F4F3EF] animate-pulse" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl bg-[#F4F3EF] border border-[#141413]/8 p-12 text-center space-y-4">
            <h2 className="font-serif text-2xl text-[#141413]">No matching catalog SKUs</h2>
            <p className="text-xs text-[#63615B] max-w-md mx-auto">Adjust your search keyword, category filter, or Incoterms preference to browse all active factory lines.</p>
            <button type="button" onClick={() => setFilters({ sort: 'featured', page: 1, limit: 16 })} className="rounded-full bg-[#141413] text-[#FAF9F6] px-6 py-2.5 text-xs font-medium cursor-pointer">
              Reset Catalog Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((product) => (
              <ProductStudioCard key={product.id} product={product} onQuickInspect={(item) => setInspected(mapCatalogProductToShowcase(item))} />
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <button type="button" disabled={pagination.page <= 1} onClick={() => updateFilters({ page: pagination.page - 1 })} className="rounded-full border border-[#141413]/15 px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer">Previous</button>
            <span className="text-xs text-[#63615B] tabular-figures">Page {pagination.page} of {pagination.totalPages}</span>
            <button type="button" disabled={pagination.page >= pagination.totalPages} onClick={() => updateFilters({ page: pagination.page + 1 })} className="rounded-full border border-[#141413]/15 px-4 py-2 text-xs font-medium disabled:opacity-40 cursor-pointer">Next</button>
          </div>
        )}
      </div>

      <ProductQuickInspectDrawer product={inspected} onClose={() => setInspected(null)} />
    </div>
  );
}
