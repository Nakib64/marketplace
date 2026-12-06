'use client';

import React from 'react';
import Link from 'next/link';
import { FadeReveal } from '@/components/motion/MotionPrimitives';
import { useHomepageCms } from '@/features/home/hooks/useHomepageCms';

export function BottomCTA() {
  const { data: cms } = useHomepageCms();

  const isLegacyCopy = (text?: string) => !text || /talent|freelanc|banglance/i.test(text);
  const headline = isLegacyCopy(cms?.clientCtaTitle)
    ? 'Launch a sealed BOQ tender or onboard your mill today.'
    : cms!.clientCtaTitle;

  return (
    <section
      id="cta-bottom"
      className="bg-dark-surface text-on-dark-surface border-t border-dark-outline"
    >
      <div className="max-w-[1360px] mx-auto px-5 lg:px-10 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <FadeReveal className="flex flex-col gap-3 max-w-2xl">
          <span className="font-label text-label-sm uppercase text-coral">
            READY FOR INSTITUTIONAL SOURCING
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-surface text-balance">
            {headline}
          </h2>
        </FadeReveal>

        <FadeReveal delay={0.08} className="flex flex-wrap items-center gap-4 shrink-0">
          <Link
            href="/dashboard/open-rfqs"
            className="rounded-full bg-primary text-on-primary px-7 py-3.5 hover:bg-primary-hover transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Explore Open RFQs ↗</span>
          </Link>
          <Link
            href="/register"
            className="rounded-full border border-dark-outline text-on-dark-surface px-7 py-3.5 hover:border-on-dark-surface transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">Create KYB Account</span>
          </Link>
        </FadeReveal>
      </div>
    </section>
  );
}
