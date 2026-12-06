'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { useSuppliers } from '../hooks/useSuppliers';
import { cn } from '@/lib/utils';

export function SuppliersDirectoryView() {
  const [q, setQ] = useState('');
  const [cityFilter, setCityFilter] = useState('All Cities');
  const [kybOnly, setKybOnly] = useState(false);

  const cityParam = cityFilter !== 'All Cities' ? cityFilter : undefined;
  const { data, isLoading } = useSuppliers({
    q: q.trim() || undefined,
    city: cityParam,
    kybOnly,
  });

  const suppliers = data?.items || [];
  const totalCount = data?.pagination?.total ?? suppliers.length;
  const dbCities = useMemo(() => ['All Cities', ...(data?.cities || [])], [data?.cities]);
  const hubCount = (data?.cities || []).length;
  const featured = suppliers[0];
  const directoryList = suppliers.slice(featured ? 1 : 0);

  return (
    <div className="bg-surface min-h-screen">
      {/* Editorial Header */}
      <section className="border-b border-outline bg-surface py-10 lg:py-12">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="font-label text-label-sm uppercase text-coral-text">
              KYB AUDITED MANUFACTURER NETWORK
            </p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Verified Suppliers &amp; Manufacturers
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Every listed factory is vetted across corporate registration, tax ID / EIN, and
              Corporate ACH / SWIFT Wire settlement compliance.
            </p>
          </div>
          {isLoading ? (
            <div className="flex items-center gap-6 shrink-0">
              <div className="h-12 w-24 rounded-sm bg-surface-secondary animate-pulse" />
              <div className="h-12 w-32 rounded-sm bg-surface-secondary animate-pulse" />
            </div>
          ) : (
            <div className="flex items-center gap-6 shrink-0">
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {totalCount}
                </span>
                <span className="font-body text-body-sm text-on-surface-muted">Listed Mills</span>
              </div>
              <div className="w-px h-10 bg-outline" />
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-on-surface tabular-nums">
                  {hubCount} {hubCount === 1 ? 'Hub' : 'Hubs'}
                </span>
                <span className="font-body text-body-sm text-on-surface-muted">
                  {(data?.cities || []).slice(0, 4).join(' · ') || 'Active Regions'}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Audited Mill Asymmetric Spotlight (7/5) */}
      {isLoading ? (
        <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-10 border-b border-outline">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 aspect-[16/9] bg-surface-secondary animate-pulse" />
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="h-4 w-48 bg-surface-secondary animate-pulse" />
              <div className="h-10 w-5/6 bg-surface-secondary animate-pulse" />
              <div className="h-16 w-full bg-surface-secondary animate-pulse" />
              <div className="h-16 w-full border-y border-outline bg-surface-secondary/50 animate-pulse" />
              <div className="h-11 w-48 rounded-full bg-surface-secondary animate-pulse" />
            </div>
          </div>
        </section>
      ) : (
        featured && (
          <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-10 border-b border-outline">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <Link
                href={`/dashboard/suppliers/${featured.slug}`}
                className="lg:col-span-7 relative block aspect-[16/9] bg-surface-secondary overflow-hidden group"
              >
                <Image
                  src={resolveMediaUrl(featured.bannerUrl || featured.logoUrl)}
                  alt={featured.tradeName || featured.legalName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-state-change"
                />
              </Link>
              <div className="lg:col-span-5 flex flex-col gap-5">
                <span className="font-label text-label-sm uppercase text-coral-text">
                  FEATURED PARTNER · {(featured.city || featured.country || 'INDUSTRIAL HUB').toUpperCase()}
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                  {featured.tradeName || featured.legalName}
                </h2>
                <p className="font-body text-body-md text-on-surface-muted">
                  {featured.annualCapacity ? `${featured.annualCapacity} capacity · ` : ''}
                  {featured.factoryAddress || featured.city || 'Audited Facility'} ·{' '}
                  {featured.kybDocuments.length} KYB compliance filings audited for B2B escrow
                  contracts.
                </p>
                <div className="grid grid-cols-3 gap-4 py-4 border-y border-outline tabular-nums">
                  <div>
                    <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                      ON-TIME
                    </span>
                    <span className="font-title text-title-lg text-on-surface">
                      {featured.onTimeDeliveryRate.toFixed(1)}%
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                      COMPLETED
                    </span>
                    <span className="font-title text-title-lg text-on-surface">
                      {featured.totalOrders} POs
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                      CERTS
                    </span>
                    <span className="font-title text-title-lg text-on-surface">
                      {featured.kybDocuments.length} Audited
                    </span>
                  </div>
                </div>
                <Link
                  href={`/dashboard/suppliers/${featured.slug}`}
                  className="self-start rounded-full bg-dark-surface text-on-dark-surface px-6 py-3 font-label text-label-lg hover:bg-primary transition-colors duration-state-change"
                >
                  Open Mill Showroom ↗
                </Link>
              </div>
            </div>
          </section>
        )
      )}

      {/* Search & DB City Filter Bar */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-6 border-b border-outline">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-md">
            <span
              className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-4 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search factory name, specialty, or city..."
              aria-label="Search suppliers"
              className="w-full h-11 pl-11 pr-4 rounded-full bg-surface-elevated border border-outline text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dbCities.map((city) => {
              const active = cityFilter === city;
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setCityFilter(city)}
                  className={cn(
                    'rounded-full px-4 py-2 font-label text-label-md transition-colors duration-state-change cursor-pointer',
                    active
                      ? 'bg-dark-surface text-on-dark-surface'
                      : 'border border-outline-strong text-on-surface-muted hover:text-on-surface hover:border-on-surface'
                  )}
                >
                  {city}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setKybOnly((v) => !v)}
              className={cn(
                'rounded-full px-4 py-2 font-label text-label-md border transition-colors cursor-pointer',
                kybOnly
                  ? 'bg-jade text-on-primary border-jade'
                  : 'border-outline-strong text-on-surface-muted hover:text-on-surface'
              )}
            >
              KYB Audited Only
            </button>
          </div>
        </div>
      </section>

      {/* 2-Column Architectural Mill Index */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-3">
                <div className="aspect-[16/10] bg-surface-secondary animate-pulse" />
                <div className="h-4 w-1/3 bg-surface-secondary animate-pulse" />
                <div className="h-6 w-2/3 bg-surface-secondary animate-pulse" />
                <div className="h-4 w-4/5 bg-surface-secondary animate-pulse" />
              </div>
            ))}
          </div>
        ) : suppliers.length === 0 ? (
          <div className="rounded-md border border-outline bg-surface-elevated p-12 text-center space-y-2">
            <p className="font-headline text-headline-sm text-on-surface">
              No matching suppliers yet
            </p>
            <p className="font-body text-body-sm text-on-surface-muted">
              Try clearing your search filter or check back as audited suppliers publish showrooms.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-14 items-start">
            {(directoryList.length ? directoryList : suppliers).map((s) => (
              <article key={s.id} className="flex flex-col gap-4 group">
                <Link
                  href={`/dashboard/suppliers/${s.slug}`}
                  className="relative block aspect-[16/10] w-full bg-surface-secondary overflow-hidden"
                >
                  <Image
                    src={resolveMediaUrl(s.bannerUrl || s.logoUrl)}
                    alt={s.tradeName || s.legalName}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-state-change"
                  />
                </Link>
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted">
                      {(s.city || s.country || 'VERIFIED HUB').toUpperCase()} ·{' '}
                      {s.kybStatus === 'VERIFIED' ? 'KYB AUDITED' : s.kybStatus}
                    </span>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {s.onTimeDeliveryRate.toFixed(1)}% On-Time
                    </span>
                  </div>
                  <Link
                    href={`/dashboard/suppliers/${s.slug}`}
                    className="hover:text-primary transition-colors duration-state-change"
                  >
                    <h3 className="font-headline text-headline-sm text-on-surface">
                      {s.tradeName || s.legalName}
                    </h3>
                  </Link>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    {s.factoryAddress || [s.city, s.country].filter(Boolean).join(', ') || 'Registered Factory'} ·{' '}
                    {s.kybDocuments.length} Verified Certs · {s.totalOrders} Completed POs
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
