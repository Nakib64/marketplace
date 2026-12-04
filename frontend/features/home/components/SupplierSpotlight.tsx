'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { CURATED_PRODUCTS } from '@/features/home/data/b2bShowcaseData';
import { FadeReveal, StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { Badge } from '@/components/ui/Badge';

export function SupplierSpotlight() {
  const featuredSuppliers = CURATED_PRODUCTS.slice(0, 3);

  return (
    <section id="suppliers" className="bg-[#F4F3EF] border-t border-[#141413]/8 py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-12">
        <FadeReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">
              Audited Factory Partners
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-medium text-[#141413] tracking-tight">
              Every vendor vetted across Trade License, e-TIN & VAT/BIN.
            </h2>
          </div>
          <Link
            href="/freelancers"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#141413] border-b border-[#141413]/30 pb-1 hover:border-[#141413] transition-colors w-fit"
          >
            View All Suppliers <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </FadeReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredSuppliers.map((item, idx) => (
            <FadeReveal key={item.id} delay={idx * 0.06}>
              <Link
                href="/freelancers"
                className="group block rounded-2xl bg-white border border-[#141413]/8 p-5 space-y-4 hover:border-[#141413]/25 transition-colors"
              >
                <StudioImageFrame
                  src={item.imageUrl}
                  alt={item.supplierName}
                  aspectClass="aspect-[16/10]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="success" withDot>
                    KYB Audited
                  </Badge>
                  <span className="text-[11px] font-medium tabular-figures text-[#141413]">
                    {item.onTimeRate}% On-Time
                  </span>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-medium text-[#141413] group-hover:text-[#8B6B43] transition-colors">
                    {item.supplierName}
                  </h3>
                  <p className="text-xs text-[#63615B] mt-1">
                    {item.supplierLocation} · {item.incoterms}
                  </p>
                </div>
              </Link>
            </FadeReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
