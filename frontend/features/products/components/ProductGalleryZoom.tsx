'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductImageItem } from '../types/product.types';
import { resolveMediaUrl } from '../utils/tierPricing';

interface ProductGalleryZoomProps {
  productId: string;
  title: string;
  images: ProductImageItem[];
}

export function ProductGalleryZoom({ productId, title, images }: ProductGalleryZoomProps) {
  const [selected, setSelected] = useState<{ id: string; idx: number }>({ id: productId, idx: 0 });
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');

  const safeIdx = selected.id === productId && images[selected.idx] ? selected.idx : 0;
  const active = images[safeIdx];
  const mainSrc = resolveMediaUrl(active?.url);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div className="space-y-4">
      <div
        onClick={() => setZoomed((z) => !z)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomed(false)}
        className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#F4F3EF] border border-[#141413]/8 cursor-zoom-in"
      >
        <Image
          src={mainSrc}
          alt={active?.altText || title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          placeholder={active?.blurDataUrl ? 'blur' : 'empty'}
          blurDataURL={active?.blurDataUrl || undefined}
          style={{ transformOrigin: origin }}
          className={cn(
            'object-cover transition-transform duration-300 ease-out',
            zoomed ? 'scale-150' : 'scale-100'
          )}
        />
        <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-[#FAF9F6]/90 px-3 py-1.5 text-[11px] font-medium text-[#141413] border border-[#141413]/10">
          <ZoomIn className="w-3.5 h-3.5" /> {zoomed ? 'Reset' : 'Click to Zoom'}
        </span>
        {active && (
          <span className="absolute top-4 left-4 rounded-full bg-[#141413]/80 text-[#FAF9F6] px-3 py-1 text-[10px] tracking-[0.14em] uppercase font-medium">
            {active.angleTag}
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((img, idx) => (
            <button
              key={img.id || `${img.url}-${idx}`}
              type="button"
              onClick={() => setSelected({ id: productId, idx })}
              className={cn(
                'relative aspect-square overflow-hidden rounded-xl border transition-all cursor-pointer bg-[#F4F3EF]',
                idx === safeIdx
                  ? 'border-[#141413] ring-2 ring-[#141413]/15'
                  : 'border-[#141413]/10 opacity-75 hover:opacity-100'
              )}
            >
              <Image
                src={resolveMediaUrl(img.thumbnailUrl || img.url)}
                alt={img.altText || `${title} ${img.angleTag}`}
                fill
                sizes="120px"
                className="object-cover"
              />
              <span className="absolute bottom-1 left-1 rounded bg-[#141413]/75 px-1.5 py-0.5 text-[9px] text-[#FAF9F6] uppercase">
                {img.angleTag}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
