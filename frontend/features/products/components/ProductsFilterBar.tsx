'use client';

import React from 'react';
import { Search, ShieldCheck, PackageCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CatalogCategorySummary, Incoterms, ProductSearchParams } from '../types/product.types';

interface ProductsFilterBarProps {
  filters: ProductSearchParams;
  categories: CatalogCategorySummary[];
  onChange: (next: Partial<ProductSearchParams>) => void;
}

const INCOTERMS_OPTIONS: Array<Incoterms | 'ALL'> = ['ALL', 'EXW', 'FOB', 'CIF', 'DDP'];

export function ProductsFilterBar({ filters, categories, onChange }: ProductsFilterBarProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#63615B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.q || ''}
            onChange={(e) => onChange({ q: e.target.value || undefined, page: 1 })}
            placeholder="Search SKUs, kraft cartons, SS316 hardware, GSM..."
            className="w-full rounded-full bg-white border border-[#141413]/12 pl-11 pr-4 py-2.5 text-sm text-[#141413] placeholder:text-[#9D9A92] focus:outline-none focus:border-[#141413]/40"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onChange({ verifiedOnly: filters.verifiedOnly ? undefined : true, page: 1 })}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium border transition-colors cursor-pointer',
              filters.verifiedOnly ? 'bg-[#1B3B32] text-[#FAF9F6] border-[#1B3B32]' : 'bg-white text-[#141413] border-[#141413]/12 hover:border-[#141413]/30'
            )}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> KYB Verified
          </button>

          <button
            type="button"
            onClick={() => onChange({ sampleAvailable: filters.sampleAvailable ? undefined : true, page: 1 })}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium border transition-colors cursor-pointer',
              filters.sampleAvailable ? 'bg-[#8B6B43] text-[#FAF9F6] border-[#8B6B43]' : 'bg-white text-[#141413] border-[#141413]/12 hover:border-[#141413]/30'
            )}
          >
            <PackageCheck className="w-3.5 h-3.5" /> Sample Order
          </button>

          <select
            aria-label="Incoterms filter"
            value={filters.incoterms || 'ALL'}
            onChange={(e) => onChange({ incoterms: e.target.value === 'ALL' ? undefined : (e.target.value as Incoterms), page: 1 })}
            className="rounded-full bg-white border border-[#141413]/12 px-4 py-2 text-xs font-medium text-[#141413] focus:outline-none"
          >
            {INCOTERMS_OPTIONS.map((term) => <option key={term} value={term}>{term === 'ALL' ? 'All Incoterms' : `Incoterm: ${term}`}</option>)}
          </select>

          <select
            aria-label="Sort products"
            value={filters.sort || 'featured'}
            onChange={(e) => onChange({ sort: e.target.value as ProductSearchParams['sort'], page: 1 })}
            className="rounded-full bg-white border border-[#141413]/12 px-4 py-2 text-xs font-medium text-[#141413] focus:outline-none"
          >
            <option value="featured">Featured SKUs</option>
            <option value="price_asc">Lowest Unit Price</option>
            <option value="price_desc">Highest Unit Price</option>
            <option value="newest">Newest Arrivals</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange({ category: undefined, page: 1 })}
          className={cn(
            'px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
            !filters.category ? 'bg-[#141413] text-[#FAF9F6]' : 'bg-white text-[#63615B] border border-[#141413]/10 hover:text-[#141413]'
          )}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onChange({ category: cat.slug, page: 1 })}
            className={cn(
              'px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer',
              filters.category === cat.slug ? 'bg-[#141413] text-[#FAF9F6]' : 'bg-white text-[#63615B] border border-[#141413]/10 hover:text-[#141413]'
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  );
}
