'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';
import type { CatalogOrganizationSummary } from '../types/product.types';

export function ProductSupplierCard({ org }: { org: CatalogOrganizationSummary }) {
  return (
    <div className="border border-outline rounded-md bg-surface-elevated p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-16 bg-surface-secondary shrink-0 overflow-hidden">
          <Image
            src={STUDIO_MEDIA.corrugatorMill}
            alt={org.tradeName || org.legalName}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            {org.kybStatus === 'VERIFIED' ? 'KYB AUDITED MANUFACTURER' : 'SUPPLIER PARTNER'}
          </span>
          <h3 className="font-title text-title-md text-on-surface">
            {org.tradeName || org.legalName}
          </h3>
          <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
            {org.factoryAddress || org.city || 'Bangladesh'}
            {org.totalOrders ? ` · ${org.totalOrders} POs` : ''} ·{' '}
            {org.onTimeDeliveryRate.toFixed(1)}% On-Time
          </p>
        </div>
      </div>
      <Link
        href={`/dashboard/suppliers/${org.slug}`}
        className="rounded-full border border-outline-strong px-4 py-2 text-on-surface hover:border-on-surface transition-colors duration-state-change shrink-0 text-center font-label text-label-md"
      >
        Visit Showroom ↗
      </Link>
    </div>
  );
}
