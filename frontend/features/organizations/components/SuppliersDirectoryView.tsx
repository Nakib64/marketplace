'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { Badge } from '@/components/ui/Badge';
import { useSuppliers } from '../hooks/useSuppliers';

const FALLBACK_BANNER =
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=85';

export function SuppliersDirectoryView() {
  const [q, setQ] = useState('');
  const [kybOnly, setKybOnly] = useState(false);
  const { data, isLoading } = useSuppliers({ q: q.trim() || undefined, kybOnly });
  const suppliers = data?.items || [];

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-14 md:py-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">
              KYB Audited Manufacturer Directory
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-medium text-[#141413]">
              Verified Suppliers & Exporters
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-white border border-[#141413]/12 px-4 py-2 w-72">
              <Search className="w-4 h-4 text-[#63615B]" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter by company or city..."
                className="w-full bg-transparent text-xs text-[#141413] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setKybOnly((v) => !v)}
              className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                kybOnly
                  ? 'bg-[#1B3B32] text-[#FAF9F6] border-[#1B3B32]'
                  : 'bg-white text-[#63615B] border-[#141413]/12'
              }`}
            >
              KYB Verified Only
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => <div key={i} className="h-72 rounded-2xl bg-[#F4F3EF] animate-pulse" />)}
          </div>
        ) : suppliers.length === 0 ? (
          <div className="rounded-2xl border border-[#141413]/8 bg-white p-12 text-center space-y-2">
            <p className="font-serif text-2xl text-[#141413]">No matching suppliers yet</p>
            <p className="text-xs text-[#63615B]">Try clearing your search filter or check back as audited suppliers publish showrooms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suppliers.map((s) => (
              <Link
                key={s.id}
                href={`/suppliers/${s.slug}`}
                className="group rounded-2xl bg-white border border-[#141413]/8 p-5 space-y-4 hover:border-[#141413]/25 transition-colors"
              >
                <StudioImageFrame src={s.bannerUrl || FALLBACK_BANNER} alt={s.tradeName || s.legalName} aspectClass="aspect-[16/10]" />
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={s.kybStatus === 'VERIFIED' ? 'success' : 'default'} withDot>
                    {s.kybStatus === 'VERIFIED' ? 'KYB Verified' : s.kybStatus}
                  </Badge>
                  <span className="text-[11px] tabular-figures text-[#141413]">
                    {s.onTimeDeliveryRate.toFixed(1)}% On-Time
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-serif text-xl font-medium text-[#141413] group-hover:text-[#8B6B43]">
                      {s.tradeName || s.legalName}
                    </h2>
                    <p className="text-xs text-[#63615B] mt-0.5">
                      {s.city || 'Bangladesh'} · {s.kybDocuments.length} Verified Certs
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#63615B] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
