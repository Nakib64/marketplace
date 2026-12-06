'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus } from 'lucide-react';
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
      productId: product.id,
      slug: product.slug,
      sku: product.sku,
      title: product.title,
      imageUrl: imgUrl,
      uom: product.unitOfMeasure,
      moq: product.moq,
      desiredQty: product.moq,
      targetUnitPrice: product.startingPrice,
    });

  return (
    <article className="flex flex-col gap-3.5 group">
      <div className="relative aspect-[4/5] w-full bg-surface-secondary overflow-hidden">
        <Link href={`/dashboard/catalog/${product.slug}`} className="block w-full h-full">
          <Image
            src={imgUrl}
            alt={primaryImage?.altText || product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            placeholder={primaryImage?.blurDataUrl ? 'blur' : 'empty'}
            blurDataURL={primaryImage?.blurDataUrl || undefined}
            className="object-cover group-hover:scale-[1.03] transition-transform duration-state-change"
          />
        </Link>

        {product.sampleAvailable && (
          <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface-elevated border border-outline font-label text-label-md text-on-surface">
            Sample OK
          </span>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 transition-all duration-150">
          {onQuickInspect ? (
            <button
              type="button"
              onClick={() => onQuickInspect(product)}
              className="px-3 py-1.5 rounded-full bg-surface-elevated border border-outline-strong font-label text-label-md text-on-surface hover:border-on-surface cursor-pointer"
            >
              Quick MOQ
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={handleAddToBasket}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-dark-surface text-on-dark-surface font-label text-label-md hover:bg-primary cursor-pointer transition-colors"
          >
            <Plus className="w-3 h-3" /> Add to RFQ
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
            {product.sku}
          </span>
          <span className="font-label text-label-sm uppercase text-jade-text">
            {isVerified ? 'KYB Audited' : product.organization.kybStatus}
          </span>
        </div>

        <Link
          href={`/dashboard/catalog/${product.slug}`}
          className="hover:text-primary transition-colors duration-state-change"
        >
          <h2 className="font-title text-title-md text-on-surface line-clamp-2">{product.title}</h2>
        </Link>

        <p className="font-body text-body-sm text-on-surface-muted truncate">
          {product.materialOrSpec} · {supplierName}
        </p>

        <div className="pt-2 mt-1 border-t border-outline flex items-baseline justify-between gap-2 tabular-nums">
          <span className="font-title text-title-md text-on-surface">
            ${product.startingPrice.toLocaleString()}{' '}
            <span className="font-body text-body-sm text-on-surface-muted font-normal">
              / {product.unitOfMeasure}
            </span>
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            MOQ {product.moq.toLocaleString()}
          </span>
        </div>
      </div>
    </article>
  );
}
