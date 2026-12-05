'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FadeReveal, StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { CATEGORY_LOOKBOOKS } from '@/features/home/data/b2bShowcaseData';

export function CategoryLookbook() {
  return (
    <section id="categories" className="bg-[#FAF9F6] py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-12">
        <FadeReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">
              Material Collections
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-medium text-[#141413] tracking-tight">
              Sourcing verticals photographed to mill specification.
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#141413] border-b border-[#141413]/30 pb-1 hover:border-[#141413] transition-colors w-fit"
          >
            Browse Full Catalog <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </FadeReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORY_LOOKBOOKS.map((item, idx) => (
            <FadeReveal key={item.slug} delay={idx * 0.06} className="group">
              <Link href={`/products?category=${item.slug}`} className="block space-y-3.5">
                <StudioImageFrame
                  src={item.imageUrl}
                  alt={item.title}
                  aspectClass="aspect-[4/5]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-[#141413]/10 to-transparent" />
                  <div className="absolute top-3.5 left-3.5">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-[#FAF9F6]/90 backdrop-blur-sm text-[10px] font-medium uppercase tracking-[0.12em] text-[#141413]">
                      {item.skuCount}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-[#FAF9F6] flex items-end justify-between gap-2">
                    <h3 className="font-serif text-xl font-medium leading-tight">{item.title}</h3>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </div>
                </StudioImageFrame>
                <p className="text-xs text-[#63615B] leading-relaxed">{item.subtitle}</p>
              </Link>
            </FadeReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
