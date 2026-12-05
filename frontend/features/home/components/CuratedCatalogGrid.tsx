'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CURATED_PRODUCTS, type ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { useProducts } from '@/features/products/hooks/useProducts';
import { mapCatalogProductToShowcase } from '@/features/products/utils/tierPricing';
import { FadeReveal, StudioImageFrame } from '@/components/motion/MotionPrimitives';
import { ProductQuickInspectDrawer } from './ProductQuickInspectDrawer';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { id: 'all', label: 'All SKUs' },
  { id: 'packaging', label: 'Packaging' },
  { id: 'textiles', label: 'Textiles' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'corporate-it', label: 'Workspace' },
];

export function CuratedCatalogGrid() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [inspectedProduct, setInspectedProduct] = useState<ShowcaseProduct | null>(null);
  const { data: liveCatalog } = useProducts({ featured: true, limit: 8 });

  const catalogSource = liveCatalog?.items?.length
    ? liveCatalog.items.map(mapCatalogProductToShowcase)
    : CURATED_PRODUCTS;

  const items =
    selectedCategory === 'all'
      ? catalogSource
      : catalogSource.filter((p) => p.category === selectedCategory);

  return (
    <section id="catalog" className="bg-[#F4F3EF] border-y border-[#141413]/8 py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-12">
        <FadeReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">
              Curated Studio Catalog
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-medium text-[#141413] tracking-tight">
              Factory-direct SKUs ready for instant MOQ calculation.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  'px-4 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer',
                  selectedCategory === cat.id
                    ? 'bg-[#141413] text-[#FAF9F6]'
                    : 'bg-white text-[#63615B] border border-[#141413]/10 hover:text-[#141413]'
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </FadeReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product, idx) => (
            <FadeReveal key={product.id} delay={idx * 0.05}>
              <button
                type="button"
                onClick={() => setInspectedProduct(product)}
                className="group w-full text-left space-y-3.5 cursor-pointer"
              >
                <StudioImageFrame
                  src={product.imageUrl}
                  alt={product.title}
                  aspectClass="aspect-[4/5]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                >
                  <div className="absolute bottom-3 left-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <span className="inline-block px-3 py-1.5 rounded-full bg-[#FAF9F6]/95 text-[11px] font-medium text-[#141413] shadow-sm">
                      Inspect Spec & MOQ
                    </span>
                  </div>
                </StudioImageFrame>

                <div className="space-y-1">
                  <h3 className="font-serif text-xl font-medium text-[#141413] leading-snug group-hover:text-[#8B6B43] transition-colors">
                    {product.title}
                  </h3>
                  <p className="text-xs text-[#63615B]">
                    {product.materialSpec} · MOQ {product.moq.toLocaleString()}
                  </p>
                  <p className="text-sm font-semibold tabular-figures text-[#141413] pt-0.5">
                    From ৳{(product.tiers[product.tiers.length - 1]?.unitPrice ?? product.basePrice).toLocaleString()} / {product.unit}
                    <span className="ml-2 text-[11px] font-normal text-[#63615B]">
                      · {product.incoterms}
                    </span>
                  </p>
                </div>
              </button>
            </FadeReveal>
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <Link href="/products" className="inline-flex items-center gap-2 rounded-full border border-[#141413]/20 bg-white px-6 py-2.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-[#FAF9F6] transition-colors">
            Explore All Catalog SKUs
          </Link>
        </div>
      </div>

      <ProductQuickInspectDrawer product={inspectedProduct} onClose={() => setInspectedProduct(null)} />
    </section>
  );
}
