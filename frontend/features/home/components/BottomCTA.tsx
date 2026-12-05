'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FadeReveal } from '@/components/motion/MotionPrimitives';

export function BottomCTA() {
  return (
    <section className="bg-[#FAF9F6] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <FadeReveal className="rounded-3xl bg-[#F4F3EF] border border-[#141413]/10 p-8 md:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">
              For Procurement Teams
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#141413] leading-tight">
              Launch a sealed RFQ and compare landed vendor pricing.
            </h2>
            <p className="text-sm text-[#63615B] leading-relaxed max-w-md">
              Compare multi-line quotes, lock contract terms in escrow, and authorize release only after challan inspection.
            </p>
          </div>
          <Link
            href="/client/jobs/new"
            className="w-fit inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-6 py-3 text-xs font-medium tracking-wide hover:bg-[#262523] transition-colors"
          >
            Post a Sealed RFQ <ArrowUpRight className="w-4 h-4" />
          </Link>
        </FadeReveal>

        <FadeReveal
          delay={0.08}
          className="rounded-3xl bg-[#141413] text-[#FAF9F6] p-8 md:p-12 flex flex-col justify-between gap-8"
        >
          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C8A87E]">
              For Verified Manufacturers
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#FAF9F6] leading-tight">
              Showcase studio SKUs directly to institutional buyers.
            </h2>
            <p className="text-sm text-[#B8B3A8] leading-relaxed max-w-md">
              Publish tiered MOQ rate cards, receive verified advance POs, and settle payouts cleanly into corporate bank accounts.
            </p>
          </div>
          <Link
            href="/register"
            className="w-fit inline-flex items-center gap-2 rounded-full bg-[#FAF9F6] text-[#141413] px-6 py-3 text-xs font-medium tracking-wide hover:bg-[#EAE7E0] transition-colors"
          >
            Apply as a Supplier <ArrowUpRight className="w-4 h-4" />
          </Link>
        </FadeReveal>
      </div>
    </section>
  );
}
