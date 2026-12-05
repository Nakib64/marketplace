'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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
    <div className="flex flex-col gap-4">
      <div
        onClick={() => setZoomed((z) => !z)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setZoomed(false)}
        className="relative aspect-[4/5] w-full bg-surface-secondary overflow-hidden cursor-zoom-in group border border-outline"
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
            zoomed ? 'scale-150' : 'scale-100 group-hover:scale-[1.03]'
          )}
        />
        <span className="absolute bottom-4 right-4 rounded-full bg-dark-surface text-on-dark-surface px-3.5 py-1.5 inline-flex items-center gap-1.5 font-label text-label-md">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            zoom_in
          </span>
          <span>{zoomed ? 'Reset Zoom' : 'Click to Zoom'}</span>
        </span>
        {active && (
          <span className="absolute top-4 left-4 rounded-full bg-dark-surface text-on-dark-surface px-3 py-1 font-label text-label-sm uppercase">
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
                'relative aspect-[4/3] bg-surface-secondary overflow-hidden border-2 cursor-pointer transition-colors',
                idx === safeIdx ? 'border-primary' : 'border-transparent hover:border-outline-strong'
              )}
            >
              <Image
                src={resolveMediaUrl(img.thumbnailUrl || img.url)}
                alt={img.altText || `${title} ${img.angleTag}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
