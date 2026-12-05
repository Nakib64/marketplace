'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { CatalogCategorySummary, Incoterms, ProductSearchParams } from '../types/product.types';

interface ProductsFilterBarProps {
  filters: ProductSearchParams;
  categories: CatalogCategorySummary[];
  loadingCategories?: boolean;
  totalCount?: number;
  onChange: (next: Partial<ProductSearchParams>) => void;
}

const INCOTERMS_OPTIONS: Array<Incoterms | 'ALL'> = ['ALL', 'EXW', 'FOB', 'CIF', 'DDP'];

export function ProductsFilterBar({
  filters,
  categories,
  loadingCategories,
  totalCount,
  onChange,
}: ProductsFilterBarProps) {
  return (
    <aside className="lg:col-span-3 lg:sticky lg:top-[104px] flex flex-col gap-6 border-t border-outline pt-6">
      <div className="flex flex-col gap-2">
        <label
          htmlFor="catalog-search"
          className="font-label text-label-sm uppercase text-on-surface-muted"
        >
          SEARCH CATALOG
        </label>
        <div className="relative">
          <span
            className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            id="catalog-search"
            type="search"
            value={filters.q || ''}
            onChange={(e) => onChange({ q: e.target.value || undefined, page: 1 })}
            placeholder="SKU, material, or mill..."
            className="w-full h-11 pl-10 pr-3 rounded-sm bg-surface-elevated border border-outline text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-4 border-t border-outline">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">CATEGORIES</span>
        {loadingCategories ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="h-9 rounded-sm bg-surface-secondary animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-1" role="tablist" aria-label="SKU categories">
          <button
            type="button"
            role="tab"
            aria-selected={!filters.category}
            onClick={() => onChange({ category: undefined, page: 1 })}
            className={cn(
              'text-left py-2 px-3 rounded-sm transition-colors duration-state-change cursor-pointer',
              !filters.category
                ? 'bg-dark-surface text-on-dark-surface'
                : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
            )}
          >
            <span className="font-label text-label-md">
              All Categories{typeof totalCount === 'number' ? ` (${totalCount})` : ''}
            </span>
          </button>
          {categories.map((cat) => {
            const selected = filters.category === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChange({ category: cat.slug, page: 1 })}
                className={cn(
                  'text-left py-2 px-3 rounded-sm transition-colors duration-state-change cursor-pointer',
                  selected
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
                )}
              >
                <span className="font-label text-label-md">{cat.name}</span>
              </button>
            );
          })}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-1 gap-4 pt-4 border-t border-outline">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="max-price"
            className="font-label text-label-sm uppercase text-on-surface-muted"
          >
            MAX UNIT PRICE ($ USD)
          </label>
          <input
            id="max-price"
            type="number"
            min="1"
            value={filters.maxPrice || ''}
            onChange={(e) =>
              onChange({
                maxPrice: e.target.value ? Number(e.target.value) : undefined,
                page: 1,
              })
            }
            placeholder="e.g. 500"
            className="w-full h-10 px-3 rounded-sm bg-surface-elevated border border-outline text-body-sm tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-0"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="max-moq"
            className="font-label text-label-sm uppercase text-on-surface-muted"
          >
            MAX MOQ (UNITS)
          </label>
          <input
            id="max-moq"
            type="number"
            min="1"
            value={filters.maxMoq || ''}
            onChange={(e) =>
              onChange({
                maxMoq: e.target.value ? Number(e.target.value) : undefined,
                page: 1,
              })
            }
            placeholder="e.g. 1000"
            className="w-full h-10 px-3 rounded-sm bg-surface-elevated border border-outline text-body-sm tabular-nums text-on-surface focus:border-primary focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-4 border-t border-outline">
        <label
          htmlFor="incoterms-filter"
          className="font-label text-label-sm uppercase text-on-surface-muted"
        >
          INCOTERMS
        </label>
        <select
          id="incoterms-filter"
          value={filters.incoterms || 'ALL'}
          onChange={(e) =>
            onChange({
              incoterms: e.target.value === 'ALL' ? undefined : (e.target.value as Incoterms),
              page: 1,
            })
          }
          className="w-full h-10 px-3 rounded-sm bg-surface-elevated border border-outline text-body-sm font-medium text-on-surface focus:border-primary focus:outline-none"
        >
          {INCOTERMS_OPTIONS.map((term) => (
            <option key={term} value={term}>
              {term === 'ALL' ? 'All Incoterms' : term}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-4 border-t border-outline flex flex-col gap-3">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="font-label text-label-md text-on-surface">KYB Audited Only</span>
          <input
            type="checkbox"
            checked={Boolean(filters.verifiedOnly)}
            onChange={() =>
              onChange({ verifiedOnly: filters.verifiedOnly ? undefined : true, page: 1 })
            }
            className="rounded border-outline-strong text-primary accent-primary"
          />
        </label>
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="font-label text-label-md text-on-surface">Sample Orders Enabled</span>
          <input
            type="checkbox"
            checked={Boolean(filters.sampleAvailable)}
            onChange={() =>
              onChange({
                sampleAvailable: filters.sampleAvailable ? undefined : true,
                page: 1,
              })
            }
            className="rounded border-outline-strong text-primary accent-primary"
          />
        </label>
      </div>
    </aside>
  );
}
