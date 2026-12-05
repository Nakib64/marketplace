'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Search } from 'lucide-react';
import { FadeReveal } from '@/components/motion/MotionPrimitives';
import { useHomepageCms } from '@/features/home/hooks/useHomepageCms';
import { HeroVisualMosaic } from './HeroVisualMosaic';

const DEFAULT_HEADLINE = 'Source at Scale. Pay with Certainty.';
const DEFAULT_SUBTITLE =
  'Verified industrial SKUs, tiered MOQ pricing, and escrow-backed Purchase Orders released only upon Goods Receipt Inspection.';

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const { data: cms } = useHomepageCms();

  const isLegacyCopy = (text?: string) =>
    !text || /banglance|freelance|how work should work/i.test(text);

  const headline = isLegacyCopy(cms?.heroTitle) ? DEFAULT_HEADLINE : cms!.heroTitle;
  const subtitle = isLegacyCopy(cms?.heroSubtitle) ? DEFAULT_SUBTITLE : cms!.heroSubtitle;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <section className="bg-[#FAF9F6] pt-10 pb-16 md:pt-16 md:pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        <FadeReveal className="lg:col-span-6 space-y-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B6B43]">
            KYB Verified B2B Procurement
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[60px] font-medium leading-[1.03] tracking-[-0.02em] text-[#141413]">
            {headline}
          </h1>

          <p className="text-base text-[#63615B] leading-relaxed max-w-lg">{subtitle}</p>

          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 rounded-full bg-white border border-[#141413]/12 p-1.5 pl-5 max-w-xl shadow-[0_8px_30px_rgba(20,20,19,0.04)] focus-within:border-[#141413]/40 transition-colors"
          >
            <Search className="w-4 h-4 text-[#63615B] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SKUs, kraft cartons, SS316 hardware..."
              className="w-full bg-transparent text-sm text-[#141413] placeholder:text-[#9D9A92] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-wide hover:bg-[#262523] transition-colors cursor-pointer"
            >
              Browse SKUs <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-medium text-[#141413]">
            <Link href="/products" className="underline underline-offset-4 decoration-[#8B6B43] hover:text-[#8B6B43]">
              Explore Curated Catalog
            </Link>
            <Link href="/client/jobs/new" className="text-[#63615B] hover:text-[#141413] transition-colors">
              Post a Sealed RFQ Tender →
            </Link>
          </div>
        </FadeReveal>

        <HeroVisualMosaic />
      </div>
    </section>
  );
}
