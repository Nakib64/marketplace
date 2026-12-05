'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Factory, MapPin, ShieldCheck } from 'lucide-react';
import type { CatalogOrganizationSummary } from '../types/product.types';

export function ProductSupplierCard({ org }: { org: CatalogOrganizationSummary }) {
  return (
    <div className="rounded-2xl bg-white border border-[#141413]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="text-[11px] uppercase tracking-[0.14em] text-[#63615B]">Manufactured By</p>
        <p className="font-serif text-xl font-medium text-[#141413] flex items-center gap-2">
          {org.tradeName || org.legalName}
          {org.kybStatus === 'VERIFIED' && <ShieldCheck className="w-4 h-4 text-[#1B3B32]" />}
        </p>
        <div className="flex flex-wrap gap-3 text-[11px] text-[#63615B]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#8B6B43]" />
            {org.factoryAddress || org.city || 'Bangladesh'}
          </span>
          {org.annualCapacity && (
            <span className="inline-flex items-center gap-1">
              <Factory className="w-3.5 h-3.5 text-[#8B6B43]" /> {org.annualCapacity}
            </span>
          )}
        </div>
      </div>
      <Link
        href={`/suppliers/${org.slug}`}
        className="w-fit inline-flex items-center gap-1.5 rounded-full border border-[#141413]/15 px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF]"
      >
        Supplier Showroom <ArrowUpRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
