'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { FadeReveal } from '@/components/motion/MotionPrimitives';
import { PROCUREMENT_STAGES } from '@/features/home/data/b2bShowcaseData';
import { cn } from '@/lib/utils';

export function InteractiveProcurementFlow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PROCUREMENT_STAGES[activeIndex];

  return (
    <section id="escrow-flow" className="max-w-[1360px] mx-auto px-5 lg:px-10 py-16 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 flex flex-col gap-8">
          <FadeReveal className="flex flex-col gap-2">
            <p className="font-label text-label-sm uppercase text-on-surface-muted">
              END-TO-END PROTECTED ARCHITECTURE
            </p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
              Four verifiable gates before any capital settles.
            </h2>
          </FadeReveal>

          <div
            className="border-y border-outline divide-y divide-outline"
            role="tablist"
            aria-label="Procurement architecture stages"
          >
            {PROCUREMENT_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'w-full text-left py-5 pl-4 border-l-2 flex items-start gap-4 transition-colors duration-state-change cursor-pointer',
                    isActive
                      ? 'border-primary'
                      : 'border-transparent hover:border-outline-strong'
                  )}
                >
                  <span
                    className={cn(
                      'font-label text-label-md tabular-nums pt-0.5 shrink-0',
                      isActive ? 'text-primary' : 'text-on-surface-muted'
                    )}
                  >
                    {stage.step}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-title-md text-on-surface">{stage.title}</span>
                    <span className="font-body text-body-sm text-on-surface-muted">
                      {stage.caption}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <FadeReveal delay={0.12} className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[16/11] w-full bg-surface-secondary overflow-hidden">
            <Image
              key={current.step}
              src={current.imageUrl}
              alt={current.title}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover transition-opacity duration-300"
            />
          </div>
          <div className="pt-3 border-t border-outline flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <p className="font-body text-body-sm text-on-surface-muted">{current.statusLine}</p>
            <span className="font-label text-label-md text-on-surface tabular-nums shrink-0">
              {current.highlightMetricValue}
            </span>
          </div>
        </FadeReveal>
      </div>
    </section>
  );
}
