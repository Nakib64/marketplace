'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useHomepageCms } from '@/features/home/hooks/useHomepageCms';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';
import { useProducts } from '@/features/products/hooks/useProducts';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn, formatCurrency } from '@/lib/utils';

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mounted, setMounted] = useState(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: cms, isLoading: loadingCms } = useHomepageCms();
  const { data: featuredData, isLoading: loadingProducts } = useProducts(
    { featured: true, limit: 3 },
    mounted && isAuthenticated,
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const slides = useMemo(() => {
    const products = featuredData?.items || [];
    return products.map((product) => {
      const studioImg =
        product.images.find((img) => img.angleTag === 'STUDIO') || product.images[0];
      return {
        id: product.id,
        slug: product.slug,
        badge: `${product.incoterms} · ${product.organization.city || 'AUDITED MILL'}`.toUpperCase(),
        sku: product.title,
        meta: `${formatCurrency(product.startingPrice)} / ${product.unitOfMeasure} · MOQ ${product.moq.toLocaleString()}`,
        imageUrl: resolveMediaUrl(studioImg?.url),
      };
    });
  }, [featuredData]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeIndex = slides.length > 0 ? currentSlide % slides.length : 0;
  const active = slides[activeIndex];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    const target = trimmed
      ? `/dashboard/catalog?q=${encodeURIComponent(trimmed)}`
      : '/dashboard/catalog';
    router.push(target);
  };

  return (
    <section
      aria-label="Featured procurement showcase"
      className="relative w-full bg-dark-surface text-on-dark-surface overflow-hidden border-b border-dark-outline"
    >
      <div className="absolute inset-0 z-0 overflow-hidden bg-dark-surface">
        {mounted && isAuthenticated && loadingProducts ? (
          <div className="w-full h-full bg-dark-surface-elevated animate-pulse" />
        ) : mounted && isAuthenticated && slides.length > 0 ? (
          slides.map((slide, idx) => (
            <Image
              key={slide.id}
              src={slide.imageUrl}
              alt={slide.sku}
              fill
              priority={idx === 0}
              sizes="100vw"
              className={cn(
                'object-cover transition-opacity duration-700',
                idx === activeIndex ? 'opacity-100 hero-slide-active' : 'opacity-0'
              )}
            />
          ))
        ) : (
          <Image
            src={STUDIO_MEDIA.kraftCartons}
            alt="MERIDIAN B2B Procurement Infrastructure"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="absolute inset-0 z-10 bg-dark-surface/85" />

      <div className="relative z-20 max-w-[1360px] mx-auto px-5 lg:px-10 py-16 lg:py-24 flex flex-col justify-between gap-12 min-h-[580px]">
        <div className="max-w-2xl flex flex-col items-start gap-6">
          {loadingCms ? (
            <div className="space-y-4 w-full">
              <div className="h-4 w-64 rounded bg-dark-surface-elevated animate-pulse" />
              <div className="h-14 w-full max-w-xl rounded bg-dark-surface-elevated animate-pulse" />
              <div className="h-10 w-5/6 rounded bg-dark-surface-elevated animate-pulse" />
            </div>
          ) : (
            <>
              <span className="font-label text-label-sm uppercase text-coral-tint tracking-widest">
                {cms?.heroBadge || 'MERIDIAN B2B · VERIFIED KYB & USD MILESTONE ESCROW'}
              </span>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-dark-surface text-balance">
                {cms?.heroTitle || 'Wholesale trade backed by escrow'}
              </h1>

              <p className="font-body text-body-lg text-on-dark-muted max-w-xl text-pretty transition-opacity duration-500">
                {cms?.heroSubtitle ||
                  'Source bulk apparel inputs, industrial packaging, precision hardware, and workplace gear from KYB-verified global manufacturers with GRN-protected USD settlement.'}
              </p>
            </>
          )}

          <form
            role="search"
            onSubmit={handleSearch}
            className="w-full max-w-xl flex items-center gap-2 rounded-full bg-surface-elevated border border-outline-strong p-1.5 pl-5 focus-within:border-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px] text-on-surface-muted shrink-0" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search industrial SKUs"
              placeholder="Sign in & search catalog SKUs, hardware, textiles..."
              className="w-full bg-transparent border-0 text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none px-2 py-2"
            />
            <button
              type="submit"
              className="shrink-0 inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 hover:bg-primary-hover transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-label text-label-lg">
                {mounted && isAuthenticated ? 'Browse Catalog ↗' : 'Sign In & Browse ↗'}
              </span>
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <Link
              href={mounted && isAuthenticated ? '/dashboard/catalog' : '/login?redirect=%2Fdashboard%2Fcatalog'}
              className="font-label text-label-lg text-on-dark-surface underline decoration-on-dark-muted underline-offset-4 hover:decoration-on-dark-surface transition-colors duration-state-change"
            >
              {mounted && isAuthenticated
                ? cms?.heroPrimaryCtaText || 'Open Dashboard Catalog'
                : 'Sign In to Workspace'}
            </Link>
            <Link
              href={mounted && isAuthenticated ? '/dashboard/rfqs/new' : '/register'}
              className="font-label text-label-lg text-coral-tint hover:text-on-dark-surface transition-colors duration-state-change"
            >
              {mounted && isAuthenticated
                ? `${cms?.heroSecondaryCtaText || 'Post a Sealed RFQ Tender'} →`
                : 'Create KYB Organization →'}
            </Link>
          </div>
        </div>

        {/* Bottom Slider Bar (shows authenticated DB SKUs when signed in, private access badge when guest) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-5 border-t border-dark-outline">
          {mounted && isAuthenticated ? (
            loadingProducts || !active ? (
              <div className="flex items-center gap-4">
                <div className="h-8 w-36 rounded-full bg-dark-surface-elevated animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 w-48 rounded bg-dark-surface-elevated animate-pulse" />
                  <div className="h-3 w-32 rounded bg-dark-surface-elevated animate-pulse" />
                </div>
              </div>
            ) : (
              <Link
                href={`/dashboard/catalog/${active.slug}`}
                className="flex flex-wrap items-center gap-4 group"
              >
                <span className="rounded-full bg-dark-surface-elevated border border-dark-outline px-3.5 py-1.5 text-on-dark-surface">
                  <span className="font-label text-label-md">{active.badge}</span>
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-dark-surface group-hover:text-coral-tint transition-colors">
                    {active.sku}
                  </span>
                  <span className="font-label text-label-md text-on-dark-muted tabular-nums">
                    {active.meta}
                  </span>
                </div>
              </Link>
            )
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <span className="rounded-full bg-dark-surface-elevated border border-dark-outline px-3.5 py-1.5 text-on-dark-surface">
                <span className="font-label text-label-md">PRIVATE TRADE PORTAL</span>
              </span>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-dark-surface">
                  Authenticated access required for wholesale pricing &amp; supplier dossiers
                </span>
                <span className="font-label text-label-md text-on-dark-muted">
                  KYB-verified organization session protects factory pricing and sealed RFQ terms
                </span>
              </div>
            </div>
          )}

          {mounted && isAuthenticated && slides.length > 1 && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
                {slides.map((s, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-label={`Slide ${idx + 1}`}
                      aria-selected={isSelected}
                      onClick={() => setCurrentSlide(idx)}
                      className={cn(
                        'relative h-1.5 rounded-full bg-dark-outline overflow-hidden transition-all duration-state-change cursor-pointer',
                        isSelected ? 'w-12' : 'w-6 hover:bg-on-dark-muted'
                      )}
                    >
                      <span
                        key={isSelected ? `active-${activeIndex}` : `idle-${idx}`}
                        className={cn(
                          'absolute inset-0 bg-primary rounded-full',
                          isSelected ? 'hero-progress-fill' : 'scale-x-0'
                        )}
                      />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                className="w-10 h-10 rounded-full bg-dark-surface-elevated border border-dark-outline text-on-dark-surface inline-flex items-center justify-center hover:border-on-dark-surface transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </span>
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                className="w-10 h-10 rounded-full bg-dark-surface-elevated border border-dark-outline text-on-dark-surface inline-flex items-center justify-center hover:border-on-dark-surface transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
