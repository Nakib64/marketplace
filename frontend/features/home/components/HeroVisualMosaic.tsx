'use client';

import React from 'react';
import Link from 'next/link';
import { FadeReveal, StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { HERO_MOSAIC_PRODUCTS } from '@/features/home/data/b2bShowcaseData';

export function HeroVisualMosaic() {
  const [featured, ...secondary] = HERO_MOSAIC_PRODUCTS;

  return (
    <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-stretch">
      <FadeReveal delay={0.08} className="col-span-7 group">
        <Link href="/#catalog" className="block h-full">
          <StudioImageFrame
            src={featured.imageUrl}
            alt={featured.title}
            aspectClass="aspect-[4/5] h-full min-h-[340px]"
            sizes="(max-width: 1024px) 60vw, 30vw"
            priority
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-[#141413]/15 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-[#FAF9F6]">
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#EAE7E0]">
                {featured.tag}
              </p>
              <p className="font-serif text-lg leading-snug mt-0.5">{featured.title}</p>
              <p className="text-xs tabular-figures text-[#EAE7E0] mt-1">{featured.meta}</p>
            </div>
          </StudioImageFrame>
        </Link>
      </FadeReveal>

      <div className="col-span-5 flex flex-col gap-4">
        {secondary.map((item, idx) => (
          <FadeReveal key={item.title} delay={0.14 + idx * 0.08} className="flex-1 group">
            <Link href="/#catalog" className="block h-full">
              <StudioImageFrame
                src={item.imageUrl}
                alt={item.title}
                aspectClass="aspect-square h-full min-h-[160px]"
                sizes="(max-width: 1024px) 40vw, 20vw"
                priority
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/75 via-[#141413]/10 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-[#FAF9F6]">
                  <p className="font-serif text-sm leading-tight">{item.title}</p>
                  <p className="text-[11px] tabular-figures text-[#EAE7E0] mt-0.5">{item.meta}</p>
                </div>
              </StudioImageFrame>
            </Link>
          </FadeReveal>
        ))}
      </div>
    </div>
  );
}
