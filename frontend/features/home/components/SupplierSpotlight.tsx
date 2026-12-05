'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSuppliers } from '@/features/organizations/hooks/useSuppliers';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { FadeReveal } from '@/components/motion/MotionPrimitives';

export function SupplierSpotlight() {
  const { data, isLoading } = useSuppliers({ kybOnly: true, limit: 3 });
  const suppliers = data?.items || [];

  return (
    <section id="suppliers" className="max-w-[1360px] mx-auto px-5 lg:px-10 pb-16 lg:pb-24">
      <FadeReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-10 border-t border-b border-outline pt-16">
        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="font-label text-label-sm uppercase text-on-surface-muted">
            AUDITED FACTORY PARTNERS
          </p>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
            Every vendor vetted across Trade License, Tax ID &amp; Bank Compliance.
          </h2>
        </div>
        <Link
          href="/suppliers"
          className="font-label text-label-lg text-on-surface underline decoration-outline-strong underline-offset-4 hover:text-primary hover:decoration-primary transition-colors duration-state-change shrink-0"
        >
          View All Suppliers ↗
        </Link>
      </FadeReveal>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex flex-col gap-4">
              <div className="aspect-[16/10] w-full bg-surface-secondary animate-pulse" />
              <div className="flex justify-between gap-2">
                <div className="h-5 w-2/3 bg-surface-secondary animate-pulse" />
                <div className="h-4 w-20 bg-surface-secondary animate-pulse" />
              </div>
              <div className="h-4 w-3/4 bg-surface-secondary animate-pulse" />
            </div>
          ))}
        </div>
      ) : suppliers.length === 0 ? (
        <div className="rounded-md border border-outline bg-surface-secondary p-10 text-center font-body text-body-md text-on-surface-muted">
          No KYB-audited manufacturers listed yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {suppliers.map((supplier, idx) => (
            <FadeReveal key={supplier.id} delay={idx * 0.08} className="flex flex-col gap-4 group">
              <Link
                href={`/suppliers/${supplier.slug}`}
                className="relative block aspect-[16/10] w-full bg-surface-secondary overflow-hidden"
              >
                <Image
                  src={resolveMediaUrl(supplier.bannerUrl || supplier.logoUrl)}
                  alt={`${supplier.tradeName || supplier.legalName} facility`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </Link>
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-2">
                  <Link
                    href={`/suppliers/${supplier.slug}`}
                    className="hover:text-primary transition-colors duration-state-change"
                  >
                    <h3 className="font-title text-title-lg text-on-surface">
                      {supplier.tradeName || supplier.legalName}
                    </h3>
                  </Link>
                  <span className="font-label text-label-md text-on-surface tabular-nums shrink-0">
                    {supplier.onTimeDeliveryRate.toFixed(1)}% On-Time
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted">
                  {[supplier.city, supplier.country].filter(Boolean).join(', ') || 'KYB Verified'} ·{' '}
                  {supplier.kybDocuments.length} Certs · {supplier.totalOrders} Completed POs
                </p>
              </div>
            </FadeReveal>
          ))}
        </div>
      )}
    </section>
  );
}
