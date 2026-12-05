'use client';

import React from 'react';
import Link from 'next/link';
import { FileDown, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { useProductDetail } from '../hooks/useProducts';
import { resolveMediaUrl } from '../utils/tierPricing';
import { ProductGalleryZoom } from './ProductGalleryZoom';
import { MoqTierScrubber } from './MoqTierScrubber';
import { ProductSupplierCard } from './ProductSupplierCard';

export function ProductDetailView({ slug }: { slug: string }) {
  const { data: product, isLoading } = useProductDetail(slug);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-6 aspect-[4/5] rounded-3xl bg-[#F4F3EF] animate-pulse" />
        <div className="lg:col-span-6 space-y-4">
          <div className="h-8 w-2/3 rounded bg-[#F4F3EF] animate-pulse" />
          <div className="h-40 rounded-2xl bg-[#F4F3EF] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#141413]">Product SKU Not Found</h1>
        <Link href="/products" className="text-xs font-medium underline underline-offset-4">
          Back to Verified Catalog
        </Link>
      </div>
    );
  }

  const specEntries = Object.entries(product.specifications || {});

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-12">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-[#63615B]">
          <Link href="/products" className="hover:text-[#141413]">Catalog</Link>
          <span>/</span>
          <Link href={`/products?category=${product.category.slug}`} className="hover:text-[#141413]">
            {product.category.name}
          </Link>
          <span>/</span>
          <span className="text-[#141413] font-medium">{product.sku}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <ProductGalleryZoom productId={product.id} title={product.title} images={product.images} />
          </div>

          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <Badge variant="outline">{product.sku}</Badge>
                {product.organization.kybStatus === 'VERIFIED' && (
                  <Badge variant="success" withDot>
                    KYB Verified · {product.organization.onTimeDeliveryRate.toFixed(0)}% On-Time
                  </Badge>
                )}
              </div>
              <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#141413] leading-tight">
                {product.title}
              </h1>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8B6B43]">
                {product.materialOrSpec}
              </p>
              <p className="text-sm text-[#63615B] leading-relaxed">{product.shortSummary}</p>
            </div>

            <MoqTierScrubber product={product} />

            <div className="flex flex-wrap items-center gap-5 text-xs text-[#63615B] border-y border-[#141413]/8 py-3.5">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#8B6B43]" />
                Lead time: {product.leadTimeDays} business days ({product.incoterms})
              </span>
              {product.specSheetUrl && (
                <a href={resolveMediaUrl(product.specSheetUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-[#141413] underline underline-offset-4">
                  <FileDown className="w-4 h-4 text-[#1B3B32]" /> Download Technical Spec Sheet
                </a>
              )}
            </div>

            {specEntries.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-[11px] uppercase tracking-[0.16em] text-[#63615B] font-semibold">Technical Specifications</h2>
                <div className="divide-y divide-[#141413]/8 border-y border-[#141413]/8">
                  {specEntries.map(([label, value]) => (
                    <div key={label} className="py-2.5 flex justify-between gap-4 text-xs">
                      <span className="text-[#63615B]">{label}</span>
                      <span className="text-[#141413] font-medium text-right">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <ProductSupplierCard org={product.organization} />
          </div>
        </div>
      </div>
    </div>
  );
}
