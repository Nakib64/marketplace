'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { EASE_LUXURY, FadeReveal } from '@/components/motion/MotionPrimitives';
import { PROCUREMENT_STAGES } from '@/features/home/data/b2bShowcaseData';
import { cn } from '@/lib/utils';

export function InteractiveProcurementFlow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PROCUREMENT_STAGES[activeIndex];

  return (
    <section id="workflow" className="bg-[#FAF9F6] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5 space-y-6">
          <FadeReveal className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">
              End-to-End Protected Architecture
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-medium text-[#141413] tracking-tight">
              Four verifiable gates before any capital settles.
            </h2>
          </FadeReveal>

          <div className="space-y-2.5">
            {PROCUREMENT_STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'w-full text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer',
                    isActive
                      ? 'bg-white border-[#141413]/25 shadow-[0_10px_28px_rgba(20,20,19,0.05)]'
                      : 'bg-transparent border-[#141413]/8 hover:border-[#141413]/20'
                  )}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={cn(
                        'font-serif text-lg tabular-figures font-medium',
                        isActive ? 'text-[#8B6B43]' : 'text-[#63615B]'
                      )}
                    >
                      {stage.step}
                    </span>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-[#141413]">{stage.title}</p>
                      <p className="text-xs text-[#63615B] leading-relaxed">{stage.caption}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative rounded-3xl overflow-hidden bg-[#F4F3EF] border border-[#141413]/10 aspect-[16/11]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.step}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_LUXURY }}
                className="relative w-full h-full"
              >
                <Image
                  src={current.imageUrl}
                  alt={current.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-[#141413]/10 to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-[#FAF9F6]/95 backdrop-blur-md p-5 border border-[#141413]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B6B43]">
                      {current.badge}
                    </p>
                    <p className="text-xs text-[#141413] font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3B32] shrink-0" />
                      {current.statusLine}
                    </p>
                  </div>
                  <div className="sm:text-right shrink-0">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-[#63615B]">
                      {current.highlightMetricLabel}
                    </p>
                    <p className="font-serif text-lg font-medium text-[#141413] tabular-figures">
                      {current.highlightMetricValue}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
