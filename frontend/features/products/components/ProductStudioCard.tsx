'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, ShieldCheck } from 'lucide-react';
import { useRfqCartStore } from '@/stores/useRfqCartStore';
import type { CatalogProductItem } from '../types/product.types';
import { resolveMediaUrl } from '../utils/tierPricing';

interface ProductStudioCardProps {
  product: CatalogProductItem;
  onQuickInspect?: (product: CatalogProductItem) => void;
}

export function ProductStudioCard({ product, onQuickInspect }: ProductStudioCardProps) {
  const addItem = useRfqCartStore((s) => s.addItem);
  const primaryImage =
    product.images.find((img) => img.angleTag === 'STUDIO') || product.images[0];
  const imgUrl = resolveMediaUrl(primaryImage?.url);
  const supplierName = product.organization.tradeName || product.organization.legalName;
  const isVerified = product.organization.kybStatus === 'VERIFIED';

  const handleAddToBasket = () =>
    addItem({
      productId: product.id, slug: product.slug, sku: product.sku, title: product.title,
      imageUrl: imgUrl, uom: product.unitOfMeasure, moq: product.moq, desiredQty: product.moq,
      targetUnitPrice: product.startingPrice,
    });

  return (
    <article className="group flex flex-col space-y-3">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#F4F3EF] border border-[#141413]/8">
        <Link href={`/products/${product.slug}`} className="block w-full h-full">
          <Image
            src={imgUrl}
            alt={primaryImage?.altText || product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            placeholder={primaryImage?.blurDataUrl ? 'blur' : 'empty'}
            blurDataURL={primaryImage?.blurDataUrl || undefined}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
        </Link>

        {product.sampleAvailable && (
          <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#FAF9F6]/90 text-[10px] font-medium text-[#141413] tracking-wide border border-[#141413]/10">
            Sample OK
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 transition-all duration-300">
          {onQuickInspect ? (
            <button type="button" onClick={() => onQuickInspect(product)} className="px-3 py-1.5 rounded-full bg-[#FAF9F6]/95 text-[11px] font-medium text-[#141413] shadow-sm cursor-pointer">
              Quick MOQ
            </button>
          ) : <span />}
          <button type="button" onClick={handleAddToBasket} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#141413]/90 text-[11px] font-medium text-[#FAF9F6] shadow-sm cursor-pointer">
            <Plus className="w-3 h-3" /> Add to RFQ
          </button>
        </div>
      </div>

      <Link href={`/products/${product.slug}`} className="space-y-1 block">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-lg font-medium text-[#141413] leading-snug group-hover:text-[#8B6B43] transition-colors line-clamp-2">
            {product.title}
          </h3>
          {isVerified && (
            <ShieldCheck
              aria-label="KYB Verified Manufacturer"
              className="w-4 h-4 text-[#1B3B32] shrink-0 mt-1"
            />
          )}
        </div>

        <p className="text-xs text-[#63615B] truncate">
          {product.materialOrSpec} · MOQ {product.moq.toLocaleString()}
        </p>

        <p className="text-sm font-semibold tabular-figures text-[#141413]">
          From ৳{product.startingPrice.toLocaleString()} / {product.unitOfMeasure}
          <span className="ml-1.5 text-[11px] font-normal text-[#63615B]">
            · {product.incoterms}
          </span>
        </p>

        <p className="text-[11px] text-[#63615B] truncate">
          {supplierName}
          {product.organization.city ? ` · ${product.organization.city}` : ''}
        </p>
      </Link>
    </article>
  );
}
