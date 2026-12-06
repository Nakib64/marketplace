'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck } from 'lucide-react';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { useSupplierStorefront } from '../hooks/useSuppliers';

export function SupplierStorefrontView({ slug }: { slug: string }) {
  const { data: supplier, isLoading } = useSupplierStorefront(slug);

  if (isLoading) {
    return (
      <div className="bg-surface min-h-screen">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 pt-8 pb-4">
          <div className="h-4 w-56 rounded bg-surface-secondary animate-pulse" />
        </div>
        <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 border border-outline overflow-hidden">
            <div className="lg:col-span-7 min-h-[360px] lg:min-h-[480px] bg-surface-secondary animate-pulse" />
            <div className="lg:col-span-5 bg-dark-surface p-8 lg:p-12 space-y-6">
              <div className="h-4 w-40 bg-dark-surface-elevated animate-pulse" />
              <div className="h-10 w-4/5 bg-dark-surface-elevated animate-pulse" />
              <div className="h-20 w-full bg-dark-surface-elevated animate-pulse" />
              <div className="h-16 w-full border-t border-dark-outline bg-dark-surface-elevated animate-pulse" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!supplier) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-headline text-headline-md text-on-surface">
          Supplier Showroom Not Found
        </h1>
        <Link
          href="/dashboard/suppliers"
          className="font-label text-label-lg text-primary underline underline-offset-4"
        >
          Back to Verified Suppliers
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1360px] mx-auto px-5 lg:px-10 pt-8 pb-4 flex items-center gap-2 font-body text-body-sm text-on-surface-muted"
      >
        <Link href="/dashboard/suppliers" className="hover:text-on-surface">
          Verified Suppliers
        </Link>
        <span>/</span>
        <span>{supplier.city || supplier.country || 'Verified Hub'}</span>
        <span>/</span>
        <span className="text-on-surface font-medium">
          {supplier.tradeName || supplier.legalName}
        </span>
      </nav>

      {/* Full-Width Architectural Mill Banner Split (7/5) */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-outline overflow-hidden">
          <div className="lg:col-span-7 bg-surface-secondary min-h-[360px] lg:min-h-[480px] relative overflow-hidden">
            <Image
              src={
                supplier.bannerUrl
                  ? resolveMediaUrl(supplier.bannerUrl)
                  : STUDIO_MEDIA.corrugatorMill
              }
              alt={`${supplier.tradeName || supplier.legalName} production floor`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>

          <div className="lg:col-span-5 bg-dark-surface text-on-dark-surface p-8 lg:p-12 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-label text-label-sm uppercase text-coral">
                  {supplier.kybStatus === 'VERIFIED'
                    ? 'KYB AUDITED MANUFACTURER'
                    : supplier.kybStatus}
                </span>
                <span className="font-label text-label-sm uppercase text-on-dark-muted">
                  {(supplier.city || supplier.country || 'VERIFIED HUB').toUpperCase()}
                </span>
              </div>

              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-surface text-balance">
                {supplier.tradeName || supplier.legalName}
              </h1>

              <p className="font-body text-body-md text-on-dark-muted">
                {supplier.factoryAddress
                  ? `Facility at ${supplier.factoryAddress}. `
                  : ''}
                Audited corporate supplier onboarded to MERIDIAN B2B escrow Purchase Orders and
                Goods Receipt inspection rails.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-6 border-t border-dark-outline">
              <div>
                <span className="font-label text-label-sm uppercase text-on-dark-muted block">
                  ANNUAL CAPACITY
                </span>
                <span className="font-headline text-headline-md text-on-dark-surface tabular-nums">
                  {supplier.annualCapacity || 'Verified Mill'}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-on-dark-muted block">
                  ON-TIME GRN
                </span>
                <span className="font-headline text-headline-md text-on-dark-surface tabular-nums">
                  {supplier.onTimeDeliveryRate.toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-on-dark-muted block">
                  COMPLETED POs
                </span>
                <span className="font-headline text-headline-md text-on-dark-surface tabular-nums">
                  {supplier.totalOrders}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm uppercase text-on-dark-muted block">
                  CERTIFICATIONS
                </span>
                <span className="font-headline text-headline-md text-on-dark-surface tabular-nums">
                  {supplier.kybDocuments.length} Filings
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={`/dashboard/rfqs/new?supplier=${encodeURIComponent(supplier.slug)}`}
                className="rounded-full bg-primary text-on-primary px-6 py-3 hover:bg-primary-hover transition-colors duration-state-change font-label text-label-lg"
              >
                Invite to BOQ RFQ ↗
              </Link>
              <Link
                href="/dashboard/catalog"
                className="rounded-full border border-dark-outline text-on-dark-surface px-6 py-3 hover:border-on-dark-surface transition-colors duration-state-change font-label text-label-lg"
              >
                Browse Catalog
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric 12-Col Compliance Ledger + Procurement Guidance */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <aside className="lg:col-span-5 lg:sticky lg:top-[104px] flex flex-col gap-6 border-t border-b border-outline py-6">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-coral-text">
                KYB &amp; TAX DOSSIER
              </span>
              <h2 className="font-headline text-headline-sm text-on-surface">
                Verified Compliance Ledger
              </h2>
            </div>

            {supplier.kybDocuments.length === 0 ? (
              <p className="font-body text-body-sm text-on-surface-muted">
                No verified compliance certificates published yet.
              </p>
            ) : (
              <dl className="divide-y divide-outline border-y border-outline">
                {supplier.kybDocuments.map((doc) => (
                  <div key={doc.id} className="py-4 flex flex-col gap-1">
                    <dt className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm uppercase text-on-surface-muted">
                        {doc.docType}
                      </span>
                      <span className="font-label text-label-md text-jade-text inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Audited
                      </span>
                    </dt>
                    <dd className="font-title text-title-md text-on-surface">{doc.title}</dd>
                  </div>
                ))}
              </dl>
            )}
          </aside>

          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="border-b border-outline pb-4 flex items-end justify-between">
              <div>
                <span className="font-label text-label-sm uppercase text-on-surface-muted block mb-1">
                  DIRECT MILL ENGAGEMENT
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Procurement &amp; Settlement Rails
                </h2>
              </div>
              <Link href="/dashboard/catalog" className="font-label text-label-md text-primary hover:underline">
                View Catalog SKUs ↗
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-md bg-surface-elevated border border-outline space-y-2">
                <span className="font-label text-label-sm uppercase text-coral-text">
                  SEALED BIDDING
                </span>
                <h3 className="font-title text-title-lg text-on-surface">
                  Invite to Multi-Line BOQ RFQ
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Send your itemized Bill of Quantities directly to {supplier.tradeName || supplier.legalName} for sealed proforma bidding.
                </p>
              </div>
              <div className="p-6 rounded-md bg-surface-elevated border border-outline space-y-2">
                <span className="font-label text-label-sm uppercase text-jade-text">
                  ESCROW &amp; GRN
                </span>
                <h3 className="font-title text-title-lg text-on-surface">
                  Stripe &amp; Corporate ACH Vault
                </h3>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Purchase Orders release payouts automatically once goods pass your factory gate GRN inspection.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
