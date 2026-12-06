'use client';

import React from 'react';
import Link from 'next/link';
import { useProductDetail } from '../hooks/useProducts';
import { resolveMediaUrl } from '../utils/tierPricing';
import { ProductGalleryZoom } from './ProductGalleryZoom';
import { MoqTierScrubber } from './MoqTierScrubber';
import { ProductSupplierCard } from './ProductSupplierCard';

export function ProductDetailView({ slug }: { slug: string }) {
  const { data: product, isLoading } = useProductDetail(slug);

  if (isLoading) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-6 aspect-[4/5] bg-surface-secondary animate-pulse" />
        <div className="lg:col-span-6 space-y-4">
          <div className="h-8 w-2/3 bg-surface-secondary animate-pulse" />
          <div className="h-44 bg-surface-secondary animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-headline text-headline-md text-on-surface">Product SKU Not Found</h1>
        <Link
          href="/dashboard/catalog"
          className="font-label text-label-lg text-primary underline underline-offset-4"
        >
          Back to Verified Catalog
        </Link>
      </div>
    );
  }

  const specEntries = Object.entries(product.specifications || {});

  return (
    <div className="bg-surface min-h-screen">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1360px] mx-auto px-5 lg:px-10 pt-8 pb-4 flex items-center gap-2 font-body text-body-sm text-on-surface-muted"
      >
        <Link href="/dashboard/catalog" className="hover:text-on-surface transition-colors">
          Catalog
        </Link>
        <span>/</span>
        <Link
          href={`/dashboard/catalog?category=${product.category.slug}`}
          className="hover:text-on-surface transition-colors"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-on-surface font-medium">{product.sku}</span>
      </nav>

      {/* 2-Column Sticky Layout (6/6) */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left (6 cols): Sticky 4:5 Studio Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-[104px]">
            <ProductGalleryZoom
              productId={product.id}
              title={product.title}
              images={product.images}
            />
          </div>

          {/* Right (6 cols): SKU Meta, MOQ Tier Scrubber, Specs, Supplier Card */}
          <div className="lg:col-span-6 flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-sm uppercase px-3 py-1 rounded-full bg-surface-secondary text-on-surface border border-outline">
                  {product.sku}
                </span>
                <span className="font-label text-label-md text-jade-text tabular-nums">
                  {product.organization.kybStatus === 'VERIFIED'
                    ? `KYB Audited · ${product.organization.onTimeDeliveryRate.toFixed(1)}% On-Time`
                    : product.organization.kybStatus}
                </span>
              </div>

              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
                {product.title}
              </h1>

              <p className="font-label text-label-sm uppercase text-coral-text">
                {product.materialOrSpec}
              </p>

              <p className="font-body text-body-md text-on-surface-muted">{product.shortSummary}</p>
            </div>

            <MoqTierScrubber product={product} />

            {/* Lead Time & Incoterms Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-outline">
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                    LEAD TIME
                  </span>
                  <span className="font-title text-title-md text-on-surface tabular-nums">
                    {product.leadTimeDays} Business Days
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                    INCOTERMS
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    {product.incoterms}
                  </span>
                </div>
              </div>
              {product.specSheetUrl && (
                <a
                  href={resolveMediaUrl(product.specSheetUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:text-primary-hover transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    description
                  </span>
                  <span className="font-label text-label-lg underline underline-offset-4">
                    Download Technical Spec Sheet
                  </span>
                </a>
              )}
            </div>

            {specEntries.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="font-headline text-headline-sm text-on-surface">
                  Technical Specifications
                </h2>
                <dl className="border-y border-outline divide-y divide-outline">
                  {specEntries.map(([label, value]) => (
                    <div key={label} className="py-3 flex justify-between gap-4">
                      <dt className="font-body text-body-sm text-on-surface-muted">{label}</dt>
                      <dd className="font-body text-body-sm text-on-surface text-right tabular-nums">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <ProductSupplierCard org={product.organization} />
          </div>
        </div>
      </section>
    </div>
  );
}
