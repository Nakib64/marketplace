'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Lock } from 'lucide-react';
import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import { useProducts, usePublicCategories } from '@/features/products/hooks/useProducts';
import { mapCatalogProductToShowcase } from '@/features/products/utils/tierPricing';
import { FadeReveal } from '@/components/motion/MotionPrimitives';
import { useAuthStore } from '@/stores/useAuthStore';
import { ProductQuickInspectDrawer } from './ProductQuickInspectDrawer';
import { cn, formatCurrency } from '@/lib/utils';

export function CuratedCatalogGrid() {
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [inspectedProduct, setInspectedProduct] = useState<ShowcaseProduct | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const enabled = mounted && isAuthenticated;
  const { data: categories = [], isLoading: loadingCategories } = usePublicCategories(enabled);
  const { data: liveCatalog, isLoading: loadingProducts } = useProducts(
    {
      category: selectedCategory === 'all' ? undefined : selectedCategory,
      featured: selectedCategory === 'all' ? true : undefined,
      limit: 8,
    },
    enabled,
  );

  const items = (liveCatalog?.items || []).map(mapCatalogProductToShowcase);
  const totalCatalogCount = liveCatalog?.pagination?.total ?? 0;

  return (
    <section id="catalog" className="bg-surface-secondary border-y border-outline py-16 lg:py-24">
      <div className="max-w-[1360px] mx-auto px-5 lg:px-10">
        <FadeReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 mb-12 border-b border-outline-strong">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="font-label text-label-sm uppercase text-on-surface-muted">
              CURATED STUDIO CATALOG
            </p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Verified production SKUs ready for immediate PO.
            </h2>
          </div>

          {enabled && (
            <div role="tablist" aria-label="Catalog categories" className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'rounded-full px-5 py-2 transition-colors duration-state-change cursor-pointer',
                  selectedCategory === 'all'
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'bg-transparent text-on-surface-muted border border-outline-strong hover:text-on-surface hover:border-on-surface'
                )}
              >
                <span className="font-label text-label-lg">All SKUs</span>
              </button>
              {loadingCategories
                ? [0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-9 w-24 rounded-full bg-surface-elevated border border-outline animate-pulse"
                    />
                  ))
                : categories.slice(0, 5).map((cat) => {
                    const isSelected = selectedCategory === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={cn(
                          'rounded-full px-5 py-2 transition-colors duration-state-change cursor-pointer',
                          isSelected
                            ? 'bg-dark-surface text-on-dark-surface'
                            : 'bg-transparent text-on-surface-muted border border-outline-strong hover:text-on-surface hover:border-on-surface'
                        )}
                      >
                        <span className="font-label text-label-lg">{cat.name}</span>
                      </button>
                    );
                  })}
            </div>
          )}
        </FadeReveal>

        {!enabled ? (
          <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-surface-secondary border border-outline flex items-center justify-center text-primary">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-headline-sm text-on-surface">
              Authenticated Trade Access Required
            </h3>
            <p className="font-body text-body-md text-on-surface-muted max-w-lg mx-auto">
              Wholesale unit USD tiers, factory MOQs, and downloadable technical specifications are
              protected behind organization login.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/login?redirect=%2Fdashboard%2Fcatalog"
                className="rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover transition-colors"
              >
                Sign In to Open Catalog ↗
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-outline-strong text-on-surface px-6 py-3 font-label text-label-lg hover:border-on-surface transition-colors"
              >
                Register Business Account
              </Link>
            </div>
          </div>
        ) : loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 items-start">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="flex flex-col gap-3.5">
                <div className="aspect-[4/5] w-full bg-surface-elevated animate-pulse" />
                <div className="h-5 w-4/5 bg-surface-elevated animate-pulse" />
                <div className="h-4 w-3/4 bg-surface-elevated animate-pulse" />
                <div className="h-4 w-1/2 bg-surface-elevated animate-pulse" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center space-y-3">
            <p className="font-headline text-headline-sm text-on-surface">
              No active SKUs in this category yet
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-md hover:bg-primary-hover transition-colors cursor-pointer"
            >
              Show Featured SKUs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 items-start">
            {items.map((product, idx) => {
              const minPrice = product.tiers[product.tiers.length - 1]?.unitPrice ?? product.basePrice;
              return (
                <FadeReveal key={product.id} delay={idx * 0.05}>
                  <button
                    type="button"
                    onClick={() => setInspectedProduct(product)}
                    className="w-full text-left group flex flex-col gap-3.5 cursor-pointer"
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-elevated">
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <div className="translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out absolute inset-x-0 bottom-0 bg-dark-surface text-on-dark-surface px-4 py-2.5 flex items-center justify-between">
                        <span className="font-label text-label-md">Inspect Spec &amp; MOQ</span>
                        <span aria-hidden="true">→</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors">
                        {product.title}
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-muted truncate">
                        {product.materialSpec} · MOQ {product.moq.toLocaleString()}
                      </p>
                      <p className="font-label text-label-lg text-on-surface tabular-nums pt-0.5">
                        {formatCurrency(minPrice)} / {product.unit} · {product.incoterms}
                      </p>
                    </div>
                  </button>
                </FadeReveal>
              );
            })}
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-outline-strong flex flex-wrap items-center justify-between gap-4">
          {!enabled ? (
            <span className="font-body text-body-sm text-on-surface-muted">
              Login required to browse full SKU inventory inside the dashboard workspace
            </span>
          ) : loadingProducts ? (
            <div className="h-4 w-64 bg-surface-elevated animate-pulse" />
          ) : (
            <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
              Showing {items.length} mill SKUs · {totalCatalogCount} total matching in catalog
            </span>
          )}
          <Link
            href="/dashboard/catalog"
            className="font-label text-label-lg text-primary hover:underline underline-offset-4"
          >
            {enabled ? 'Open Full Dashboard Catalog ↗' : 'Sign In for Full Catalog ↗'}
          </Link>
        </div>
      </div>

      <ProductQuickInspectDrawer
        product={inspectedProduct}
        onClose={() => setInspectedProduct(null)}
      />
    </section>
  );
}
