'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Lock } from 'lucide-react';
import { FadeReveal } from '@/components/motion/MotionPrimitives';
import { usePublicCategories } from '@/features/products/hooks/useProducts';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { useAuthStore } from '@/stores/useAuthStore';

export function CategoryLookbook() {
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: categories = [], isLoading } = usePublicCategories(mounted && isAuthenticated);

  useEffect(() => {
    setMounted(true);
  }, []);

  const topCategories = categories.slice(0, 4);
  const [featured, ...secondary] = topCategories;

  return (
    <section id="collections" className="max-w-[1360px] mx-auto px-5 lg:px-10 py-16 lg:py-24">
      <FadeReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-12 border-b border-outline">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="font-label text-label-sm uppercase text-coral-text">MATERIAL COLLECTIONS</p>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
            Sourcing verticals photographed to mill specification.
          </h2>
        </div>
        <Link
          href="/dashboard/collections"
          className="font-label text-label-lg text-on-surface underline decoration-outline-strong underline-offset-4 hover:text-primary hover:decoration-primary transition-colors duration-state-change shrink-0"
        >
          {mounted && isAuthenticated ? 'Open Dashboard Collections ↗' : 'Sign In for Collections ↗'}
        </Link>
      </FadeReveal>

      {!mounted || !isAuthenticated ? (
        <div className="rounded-md border border-outline bg-surface-secondary p-10 lg:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 font-label text-label-sm uppercase text-coral-text">
              <Lock className="w-3.5 h-3.5" /> Members-Only Industrial Collections
            </span>
            <h3 className="font-headline text-headline-sm text-on-surface">
              Sign in to unlock vertical SKU counts, pricing brackets, and technical specifications
            </h3>
            <p className="font-body text-body-sm text-on-surface-muted">
              Supplier vertical data is restricted to signed-in buyer and manufacturer accounts
              inside the dashboard workspace.
            </p>
          </div>
          <Link
            href="/login?redirect=%2Fdashboard%2Fcollections"
            className="rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover transition-colors shrink-0"
          >
            Sign In to View Collections ↗
          </Link>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="aspect-[4/5] w-full bg-surface-secondary animate-pulse" />
            <div className="h-4 w-1/3 bg-surface-secondary animate-pulse" />
            <div className="h-6 w-3/4 bg-surface-secondary animate-pulse" />
            <div className="h-4 w-full bg-surface-secondary animate-pulse" />
          </div>
          <div className="lg:col-span-7 flex flex-col divide-y divide-outline border-y border-outline">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="py-6 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center"
              >
                <div className="sm:col-span-5 aspect-[16/10] bg-surface-secondary animate-pulse" />
                <div className="sm:col-span-7 space-y-2.5">
                  <div className="h-3.5 w-1/2 bg-surface-secondary animate-pulse" />
                  <div className="h-5 w-4/5 bg-surface-secondary animate-pulse" />
                  <div className="h-4 w-full bg-surface-secondary animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : !featured ? (
        <div className="rounded-md border border-outline bg-surface-secondary p-10 text-center font-body text-body-md text-on-surface-muted">
          No material collections published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <FadeReveal className="lg:col-span-5 flex flex-col gap-4 group">
            <Link
              href={`/dashboard/catalog?category=${encodeURIComponent(featured.slug)}`}
              className="relative block aspect-[4/5] w-full overflow-hidden bg-surface-secondary"
            >
              <Image
                src={resolveMediaUrl(featured.imageUrl)}
                alt={featured.headline || featured.name}
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </Link>
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-label text-label-sm uppercase text-coral-text tabular-nums">
                  01 · {featured.name}
                </span>
                <span className="font-label text-label-md text-on-surface tabular-nums">
                  {featured._count?.catalogProducts ?? 0} SKUs
                </span>
              </div>
              <h3 className="font-headline text-headline-sm text-on-surface">
                {featured.headline || featured.name}
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                {featured.description || featured.specs?.join(' · ')}
              </p>
            </div>
          </FadeReveal>

          <div className="lg:col-span-7 flex flex-col divide-y divide-outline border-y border-outline">
            {secondary.map((item, idx) => (
              <FadeReveal
                key={item.id}
                delay={(idx + 1) * 0.06}
                className="py-6 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center group"
              >
                <Link
                  href={`/dashboard/catalog?category=${encodeURIComponent(item.slug)}`}
                  className="relative sm:col-span-5 block aspect-[16/10] overflow-hidden bg-surface-secondary"
                >
                  <Image
                    src={resolveMediaUrl(item.imageUrl)}
                    alt={item.headline || item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </Link>
                <div className="sm:col-span-7 flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-label text-label-sm uppercase text-on-surface-muted tabular-nums">
                      0{idx + 2} · {item.name}
                    </span>
                    <span className="font-label text-label-md text-on-surface tabular-nums">
                      {item._count?.catalogProducts ?? 0} SKUs
                    </span>
                  </div>
                  <Link href={`/dashboard/catalog?category=${encodeURIComponent(item.slug)}`}>
                    <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors">
                      {item.headline || item.name}
                    </h3>
                  </Link>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    {item.description || item.specs?.join(' · ')}
                  </p>
                </div>
              </FadeReveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
