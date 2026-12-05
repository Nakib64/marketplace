'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, ShieldCheck, ArrowUpRight, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { usePublicCategories } from '@/features/products/hooks/useProducts';
import { cn } from '@/lib/utils';
import { usePublicRfqs } from '../hooks/useRfqs';
import type { RfqSearchParams } from '../types/rfq.types';

export function OpenRfqsDirectoryView() {
  const [filters, setFilters] = useState<RfqSearchParams>({ sort: 'newest', page: 1, limit: 12 });
  const { data: categories = [] } = usePublicCategories();
  const { data, isLoading } = usePublicRfqs(filters);
  const rfqs = data?.items || [];

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-8">
        <header className="space-y-3 border-b border-[#141413]/8 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B6B43]">Open Corporate Tenders</p>
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#141413]">Multi-Line BOQ RFQs</h1>
          </div>
          <Link href="/buyer/rfqs/new" className="w-fit inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-5 py-2.5 text-xs font-medium">
            Post New BOQ RFQ <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#63615B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.q || ''}
              onChange={(e) => setFilters({ ...filters, q: e.target.value || undefined, page: 1 })}
              placeholder="Search tender number, item specifications, or buyer city..."
              className="w-full rounded-full bg-white border border-[#141413]/12 pl-11 pr-4 py-2.5 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setFilters({ ...filters, verifiedBuyerOnly: filters.verifiedBuyerOnly ? undefined : true, page: 1 })}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium border cursor-pointer',
              filters.verifiedBuyerOnly ? 'bg-[#1B3B32] text-[#FAF9F6] border-[#1B3B32]' : 'bg-white text-[#141413] border-[#141413]/12'
            )}
          >
            <ShieldCheck className="w-3.5 h-3.5" /> KYB Buyers Only
          </button>
          <select value={filters.category || ''} onChange={(e) => setFilters({ ...filters, category: e.target.value || undefined, page: 1 })} className="rounded-full bg-white border border-[#141413]/12 px-4 py-2 text-xs font-medium">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{[0, 1, 2, 3].map((i) => <div key={i} className="h-44 rounded-2xl bg-[#F4F3EF] animate-pulse" />)}</div>
        ) : rfqs.length === 0 ? (
          <div className="rounded-3xl bg-[#F4F3EF] p-12 text-center space-y-3">
            <h2 className="font-serif text-2xl text-[#141413]">No Open Corporate Tenders Matching Filter</h2>
            <p className="text-xs text-[#63615B]">Check back shortly or clear your category filter to view all live RFQs.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rfqs.map((rfq) => (
              <Link key={rfq.id} href={`/rfqs/${rfq.slug}`} className="group rounded-2xl bg-white border border-[#141413]/10 p-6 space-y-4 hover:border-[#141413]/30 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{rfq.rfqNumber}</Badge>
                    {rfq.isSealedBid && <Badge variant="info" icon={<Lock className="w-3 h-3" />}>Sealed</Badge>}
                  </div>
                  <span className="text-[11px] text-[#63615B] tabular-figures">Closes {new Date(rfq.bidDeadline).toLocaleDateString()}</span>
                </div>
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl font-medium text-[#141413] group-hover:text-[#8B6B43] transition-colors">{rfq.title}</h2>
                  <p className="text-xs text-[#63615B]">{rfq.buyerOrg?.tradeName || rfq.buyerOrg?.legalName} · {rfq.deliveryCity} · {rfq.incoterms}</p>
                </div>
                <div className="border-t border-[#141413]/8 pt-3 flex items-center justify-between text-xs text-[#141413] font-medium tabular-figures">
                  <span>{rfq.lineItemCount ?? rfq.lineItems.length} BOQ Items</span>
                  <span>{rfq.quoteCount ?? 0} Quotes Submitted →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
