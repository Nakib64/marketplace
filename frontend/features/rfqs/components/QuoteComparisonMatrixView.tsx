'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ordersApi } from '@/features/orders/api/ordersApi';
import { cn } from '@/lib/utils';
import { quotesApi, rfqsApi } from '../api/rfqsApi';
import { useQuoteComparisonMatrix } from '../hooks/useRfqs';
import { SealedBidVaultCard } from './SealedBidVaultCard';

export function QuoteComparisonMatrixView({ rfqId }: { rfqId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: matrix, isLoading } = useQuoteComparisonMatrix(rfqId);

  const refreshMatrix = () => queryClient.invalidateQueries({ queryKey: ['rfqs', 'matrix', rfqId] });

  const handleUnsealEarly = async () => {
    try {
      await rfqsApi.updateStatus(rfqId, 'UNDER_REVIEW');
      await refreshMatrix();
      toast.success('Tender moved to review and sealed bids unlocked.');
    } catch {
      toast.error('Unable to unlock tender early.');
    }
  };

  const handleDownloadPdf = async (quoteId: string, proformaNumber: string) => {
    try {
      const blob = await quotesApi.downloadProformaPdf(quoteId);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${proformaNumber}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to download Proforma Invoice PDF.');
    }
  };

  const handleShortlist = async (quoteId: string) => {
    try {
      await quotesApi.updateQuoteStatus(rfqId, quoteId, 'SHORTLISTED');
      await refreshMatrix();
      toast.success('Quote marked Shortlisted.');
    } catch {
      toast.error('Unable to update quote status.');
    }
  };

  const handleRevise = async (quoteId: string) => {
    try {
      await quotesApi.requestRevision(rfqId, quoteId, 'Please optimize landed freight cost');
      await refreshMatrix();
      toast.success('Revision request dispatched to supplier.');
    } catch {
      toast.error('Unable to request quote revision.');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-[1280px] mx-auto py-8 flex flex-col gap-8">
        <div className="pb-6 border-b border-outline space-y-3">
          <div className="h-4 w-40 rounded bg-surface-secondary animate-pulse" />
          <div className="h-10 w-2/3 rounded bg-surface-secondary animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-surface-secondary animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-80 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
      </div>
    );
  }
  if (!matrix) {
    return <div className="max-w-4xl mx-auto py-12 text-center font-body text-body-md text-on-surface-muted">Comparison matrix unavailable.</div>;
  }
  if (matrix.sealed) {
    return (
      <SealedBidVaultCard
        rfqNumber={matrix.rfq.rfqNumber}
        bidDeadline={matrix.rfq.bidDeadline}
        totalQuotesSubmitted={matrix.totalQuotesSubmitted}
        onUnsealEarly={handleUnsealEarly}
      />
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto flex flex-col gap-8">
      {/* Header & Metadata Bar */}
      <div className="flex flex-col gap-4 pb-6 border-b border-outline">
        <Link
          href="/dashboard/rfqs"
          className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-on-surface w-fit"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
          <span className="font-label text-label-md">Back to Buyer RFQs</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-label text-label-md px-2.5 py-1 rounded-sm bg-surface-secondary border border-outline text-on-surface tabular-nums">
                {matrix.rfq.rfqNumber}
              </span>
              <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-saffron-tint text-saffron-text">
                {matrix.rfq.status}
              </span>
              <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                {matrix.vendors.length} Competing Proforma Quote(s)
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              {matrix.rfq.title}
            </h1>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
              Closes {new Date(matrix.rfq.bidDeadline).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Quote Comparison Matrix */}
      {matrix.vendors.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center font-body text-body-md text-on-surface-muted">
          No itemized vendor quotes submitted yet.
        </div>
      ) : (
        <div className="rounded-md bg-surface-elevated border border-outline overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="border-b border-outline bg-surface-secondary">
                <th className="sticky left-0 z-20 bg-surface-secondary p-5 w-[280px] border-r border-outline align-top">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">BOQ LINE ITEM</span>
                </th>
                {matrix.vendors.map((v, idx) => {
                  const isLowest = v.quoteId === matrix.lowestTotalQuoteId;
                  const isFastest = v.quoteId === matrix.fastestLeadTimeQuoteId;
                  return (
                    <th
                      key={v.quoteId}
                      className={cn(
                        'p-5 min-w-[240px] border-r last:border-r-0 border-outline align-top',
                        isLowest && 'bg-surface-elevated'
                      )}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          {isLowest ? (
                            <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-jade-tint text-jade-text">
                              Lowest Landed
                            </span>
                          ) : isFastest ? (
                            <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-surface-elevated border border-outline text-primary">
                              Fastest Lead
                            </span>
                          ) : (
                            <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-surface-elevated border border-outline text-on-surface-muted">
                              Rank #{idx + 1}
                            </span>
                          )}
                          {v.kybStatus === 'VERIFIED' && (
                            <span className="font-label text-label-md text-primary inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">verified</span>
                              KYB
                            </span>
                          )}
                        </div>
                        <span className="font-title text-title-lg text-on-surface">{v.supplierName}</span>
                        <span className="font-body text-body-sm font-normal text-on-surface-muted tabular-nums">
                          {v.proformaNumber} · {Math.round(v.onTimeDeliveryRate)}% On-Time
                        </span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-outline">
              {matrix.rows.map((row) => (
                <tr key={row.rfqLineItemId}>
                  <td className="sticky left-0 z-10 bg-surface-elevated p-5 border-r border-outline">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-title-md text-on-surface">{row.itemName}</span>
                      <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                        {row.quantity.toLocaleString()} {row.unitOfMeasure}
                        {row.skuOrPartNo ? ` · ${row.skuOrPartNo}` : ''}
                      </span>
                    </div>
                  </td>
                  {matrix.vendors.map((v) => {
                    const cell = row.cells.find((c) => c.quoteId === v.quoteId);
                    const isCellBest = row.lowestUnitPriceQuoteId === v.quoteId;
                    const isLowestVendor = v.quoteId === matrix.lowestTotalQuoteId;
                    return (
                      <td
                        key={v.quoteId}
                        className={cn(
                          'p-5 border-r last:border-r-0 border-outline tabular-nums',
                          isLowestVendor && 'bg-surface-elevated',
                          isCellBest && 'bg-jade-tint/60'
                        )}
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className={cn('font-title text-title-md', isCellBest ? 'text-jade-text' : 'text-on-surface')}>
                            {cell?.lineTotal != null ? `$${cell.lineTotal.toLocaleString()}` : '—'}
                          </span>
                          <span className="font-body text-body-sm text-on-surface-muted">
                            {cell?.unitPrice != null ? `$${cell.unitPrice.toLocaleString()} / ${row.unitOfMeasure}` : 'Not quoted'}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* Freight */}
              <tr>
                <td className="sticky left-0 z-10 bg-surface-elevated p-5 border-r border-outline">
                  <span className="font-body text-body-md text-on-surface-muted">DDP Freight &amp; Handling</span>
                </td>
                {matrix.vendors.map((v) => (
                  <td
                    key={v.quoteId}
                    className={cn(
                      'p-5 border-r last:border-r-0 border-outline tabular-nums',
                      v.quoteId === matrix.lowestTotalQuoteId && 'bg-surface-elevated'
                    )}
                  >
                    <span className="font-body text-body-md text-on-surface">${v.shippingCost.toLocaleString()}</span>
                  </td>
                ))}
              </tr>

              {/* VAT */}
              <tr>
                <td className="sticky left-0 z-10 bg-surface-elevated p-5 border-r border-outline">
                  <span className="font-body text-body-md text-on-surface-muted">Tax / VAT</span>
                </td>
                {matrix.vendors.map((v) => (
                  <td
                    key={v.quoteId}
                    className={cn(
                      'p-5 border-r last:border-r-0 border-outline tabular-nums',
                      v.quoteId === matrix.lowestTotalQuoteId && 'bg-surface-elevated'
                    )}
                  >
                    <span className="font-body text-body-md text-on-surface">
                      ${v.vatAmount.toLocaleString()} ({v.vatPercent}%)
                    </span>
                  </td>
                ))}
              </tr>

              {/* Dispatch Lead Time */}
              <tr>
                <td className="sticky left-0 z-10 bg-surface-elevated p-5 border-r border-outline">
                  <span className="font-body text-body-md text-on-surface-muted">Dispatch Lead Time</span>
                </td>
                {matrix.vendors.map((v) => (
                  <td
                    key={v.quoteId}
                    className={cn(
                      'p-5 border-r last:border-r-0 border-outline tabular-nums',
                      v.quoteId === matrix.lowestTotalQuoteId && 'bg-surface-elevated'
                    )}
                  >
                    <span className="font-title text-title-md text-on-surface">{v.leadTimeDays} Business Days</span>
                  </td>
                ))}
              </tr>

              {/* Landed Grand Total & Actions */}
              <tr className="bg-surface-secondary">
                <td className="sticky left-0 z-10 bg-surface-secondary p-5 border-r border-outline align-top">
                  <span className="font-title text-title-lg text-on-surface">Landed Grand Total</span>
                  <span className="block font-body text-body-sm text-on-surface-muted mt-1">
                    Includes Freight &amp; VAT
                  </span>
                </td>
                {matrix.vendors.map((v) => (
                  <td key={v.quoteId} className="p-5 border-r last:border-r-0 border-outline align-top">
                    <div className="flex flex-col gap-4">
                      <span
                        className={cn(
                          'font-headline text-headline-md tabular-nums',
                          v.quoteId === matrix.lowestTotalQuoteId ? 'text-primary' : 'text-on-surface'
                        )}
                      >
                        ${v.totalAmount.toLocaleString()}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(v.quoteId, v.proformaNumber)}
                          className="px-3 py-1.5 rounded-full border border-outline bg-surface-elevated font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer"
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShortlist(v.quoteId)}
                          className={cn(
                            'px-3 py-1.5 rounded-full border font-label text-label-md cursor-pointer',
                            v.status === 'SHORTLISTED'
                              ? 'bg-jade-tint text-jade-text border-jade/25'
                              : 'border-outline bg-surface-elevated text-on-surface hover:border-outline-strong'
                          )}
                        >
                          {v.status === 'SHORTLISTED' ? 'Shortlisted' : 'Shortlist'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRevise(v.quoteId)}
                          className="px-3 py-1.5 rounded-full border border-outline bg-surface-elevated font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer"
                        >
                          Revise
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          ordersApi
                            .createFromQuote(v.quoteId)
                            .then((po) => router.push(`/dashboard/orders/${po.id}`))
                            .catch(() => toast.error('Unable to issue PO.'))
                        }
                        className="w-full inline-flex items-center justify-center rounded-full bg-dark-surface text-on-dark-surface py-2.5 px-4 font-label text-label-lg hover:bg-primary transition-colors duration-state-change cursor-pointer"
                      >
                        Issue PO ↗
                      </button>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
