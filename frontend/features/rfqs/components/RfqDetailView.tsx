'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart3 } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRfqDetail } from '../hooks/useRfqs';
import { QuoteSubmissionDrawer } from './QuoteSubmissionDrawer';
import { RfqClarificationsPanel } from './RfqClarificationsPanel';

export function RfqDetailView({ slug }: { slug: string }) {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: rfq, isLoading } = useRfqDetail(slug);
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 lg:px-10 py-10 space-y-8">
        <div className="h-4 w-48 rounded bg-surface-secondary animate-pulse" />
        <div className="rounded-md border border-outline bg-surface-elevated p-8 space-y-4">
          <div className="h-6 w-36 rounded-full bg-surface-secondary animate-pulse" />
          <div className="h-10 w-2/3 rounded bg-surface-secondary animate-pulse" />
          <div className="h-5 w-1/2 rounded bg-surface-secondary animate-pulse" />
        </div>
        <div className="h-64 rounded-md border border-outline bg-surface-secondary animate-pulse" />
      </div>
    );
  }
  if (!rfq) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-headline text-headline-md text-on-surface">RFQ Tender Not Found</h1>
        <Link href="/dashboard/open-rfqs" className="font-label text-label-lg text-primary underline">
          Back to Open RFQs
        </Link>
      </div>
    );
  }

  const isBuyerOwner = activeOrgId === rfq.buyerOrg?.id;

  return (
    <div className="bg-surface min-h-screen">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="max-w-[1360px] mx-auto px-5 lg:px-10 pt-8 pb-4 flex items-center gap-2 font-body text-body-sm text-on-surface-muted"
      >
        <Link href="/dashboard/open-rfqs" className="hover:text-on-surface">
          Open BOQ Tenders
        </Link>
        <span>/</span>
        <span className="text-on-surface font-medium tabular-nums">{rfq.rfqNumber}</span>
      </nav>

      {/* Asymmetric 12-Col Tender Dossier */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left (8 cols): Tender Header, BOQ Table, Clarifications Q&A */}
          <div className="lg:col-span-8 flex flex-col gap-10">
            <div className="flex flex-col gap-4 border-b border-outline pb-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-label text-label-md px-3 py-1 rounded-full border border-outline-strong text-on-surface tabular-nums">
                  {rfq.rfqNumber}
                </span>
                <span className="font-label text-label-sm uppercase text-primary">{rfq.status}</span>
                {rfq.isSealedBid && (
                  <span className="font-label text-label-sm inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface-muted">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      lock
                    </span>
                    Sealed Bid
                  </span>
                )}
              </div>

              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance">
                {rfq.title}
              </h1>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-3">
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                    BUYER ORG
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    {rfq.buyerOrg?.tradeName || rfq.buyerOrg?.legalName}
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                    DELIVERY CITY
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    {rfq.deliveryCity} ({rfq.incoterms})
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                    BID DEADLINE
                  </span>
                  <span className="font-title text-title-md text-coral-text tabular-nums">
                    {new Date(rfq.bidDeadline).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-label text-label-sm uppercase text-on-surface-muted block">
                    PAYMENT TERMS
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    {rfq.preferredPaymentTerms || '100% Escrow PO'}
                  </span>
                </div>
              </div>
            </div>

            {/* Bordered BOQ Table */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Bill of Quantities (BOQ)
                </h2>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  {rfq.lineItems.length} Line Items · USD ($)
                </span>
              </div>

              <div className="overflow-x-auto border border-outline rounded-md bg-surface-elevated">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface-secondary">
                      <th className="font-label text-label-sm uppercase text-on-surface-muted py-3.5 px-4">
                        Line Item / Spec
                      </th>
                      <th className="font-label text-label-sm uppercase text-on-surface-muted py-3.5 px-4 whitespace-nowrap">
                        SKU
                      </th>
                      <th className="font-label text-label-sm uppercase text-on-surface-muted py-3.5 px-4 text-right whitespace-nowrap">
                        Quantity
                      </th>
                      <th className="font-label text-label-sm uppercase text-on-surface-muted py-3.5 px-4 text-right whitespace-nowrap">
                        Target Unit
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {rfq.lineItems.map((line) => (
                      <tr key={line.id || line.itemName}>
                        <td className="py-4 px-4">
                          <p className="font-title text-title-md text-on-surface">{line.itemName}</p>
                          {line.specifications && (
                            <p className="font-body text-body-sm text-on-surface-muted">
                              {line.specifications}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-4 font-label text-label-md text-on-surface-muted tabular-nums whitespace-nowrap">
                          {line.skuOrPartNo || 'Custom'}
                        </td>
                        <td className="py-4 px-4 font-title text-title-md text-on-surface text-right tabular-nums whitespace-nowrap">
                          {line.quantity.toLocaleString()} {line.unitOfMeasure}
                        </td>
                        <td className="py-4 px-4 font-title text-title-md text-on-surface text-right tabular-nums whitespace-nowrap">
                          {line.targetUnitPrice
                            ? `$${Number(line.targetUnitPrice).toLocaleString()}`
                            : 'Open Bid'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <RfqClarificationsPanel
              rfqId={rfq.id}
              rfqSlug={rfq.slug}
              clarifications={rfq.clarifications || []}
              canAsk={!isBuyerOwner && Boolean(activeOrgId)}
            />
          </div>

          {/* Right (4 cols): Sticky Bid Readiness & Escrow Summary Panel */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[104px] bg-dark-surface text-on-dark-surface p-8 flex flex-col gap-6">
            <div className="flex flex-col gap-2 border-b border-dark-outline pb-5">
              <span className="font-label text-label-sm uppercase text-coral">
                SEALED BIDDING DESK
              </span>
              <h2 className="font-headline text-headline-sm text-on-dark-surface">
                {isBuyerOwner ? 'Buyer Evaluation Controls' : 'Submit Proforma Quote'}
              </h2>
              <p className="font-body text-body-sm text-on-dark-muted">
                Unit pricing, freight, and VAT remain sealed until{' '}
                {new Date(rfq.bidDeadline).toLocaleDateString()}.
              </p>
            </div>

            <dl className="divide-y divide-dark-outline border-b border-dark-outline">
              <div className="py-3 flex justify-between gap-4">
                <dt className="font-body text-body-sm text-on-dark-muted">Competing Bids</dt>
                <dd className="font-title text-title-md text-on-dark-surface tabular-nums">
                  {rfq.quoteCount ?? 0} Quotes
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="font-body text-body-sm text-on-dark-muted">Escrow Rail</dt>
                <dd className="font-title text-title-md text-on-dark-surface">100% PO Funded</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="font-body text-body-sm text-on-dark-muted">Inspection</dt>
                <dd className="font-title text-title-md text-on-dark-surface">AQL 2.5 GRN</dd>
              </div>
              <div className="py-3 flex justify-between gap-4">
                <dt className="font-body text-body-sm text-on-dark-muted">Tax Compliance</dt>
                <dd className="font-title text-title-md text-on-dark-surface">VAT Mushak 6.3</dd>
              </div>
            </dl>

            {isBuyerOwner ? (
              <Link
                href={`/dashboard/rfqs/${rfq.id}/quotes`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change font-label text-label-lg"
              >
                <BarChart3 className="w-4 h-4" /> Open Comparison Matrix ({rfq.quoteCount ?? 0})
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                disabled={!activeOrgId}
                className="w-full rounded-full bg-primary text-on-primary py-3.5 px-6 hover:bg-primary-hover transition-colors duration-state-change disabled:opacity-45 cursor-pointer font-label text-label-lg"
              >
                {activeOrgId ? 'Submit Proforma Quote ↗' : 'Sign In with Org to Bid'}
              </button>
            )}
          </aside>
        </div>
      </section>

      <QuoteSubmissionDrawer rfq={rfq} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
