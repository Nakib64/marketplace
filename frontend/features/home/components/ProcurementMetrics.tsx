'use client';

import React from 'react';
import { FadeReveal } from '@/components/motion/MotionPrimitives';

const METRICS = [
  { value: '1,600+', label: 'Catalogued Industrial SKUs' },
  { value: '100%', label: 'Escrow Purchase Protection' },
  { value: '48h', label: 'Average Sealed Quote Turnaround' },
  { value: '98.4%', label: 'Verified On-Time GRN Fulfillment' },
];

export function ProcurementMetrics() {
  return (
    <section className="border-y border-[#141413]/8 bg-[#F4F3EF]/70">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 md:py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {METRICS.map((metric, idx) => (
            <FadeReveal key={metric.label} delay={idx * 0.05} className="space-y-1.5">
              <p className="font-serif text-3xl md:text-4xl font-medium text-[#141413] tabular-figures tracking-tight">
                {metric.value}
              </p>
              <p className="text-xs uppercase tracking-[0.12em] text-[#63615B]">
                {metric.label}
              </p>
            </FadeReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
