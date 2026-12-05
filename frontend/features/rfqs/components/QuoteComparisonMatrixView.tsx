'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileDown, CheckCircle2, RotateCcw, ArrowUpRight } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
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

  if (isLoading) return <div className="max-w-6xl mx-auto p-10 text-sm text-[#63615B]">Loading comparison matrix...</div>;
  if (!matrix) return <div className="max-w-4xl mx-auto p-12 text-center text-sm text-[#63615B]">Comparison matrix unavailable.</div>;
  if (matrix.sealed) return <SealedBidVaultCard rfqNumber={matrix.rfq.rfqNumber} bidDeadline={matrix.rfq.bidDeadline} totalQuotesSubmitted={matrix.totalQuotesSubmitted} onUnsealEarly={handleUnsealEarly} />;

  return (
    <div className="max-w-7xl mx-auto py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/8 pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">{matrix.rfq.rfqNumber} · Side-by-Side Evaluation</p>
          <h1 className="font-serif text-3xl font-medium text-[#141413]">{matrix.rfq.title}</h1>
        </div>
        <Link href="/buyer/rfqs" className="text-xs font-medium underline underline-offset-4">← All Buyer RFQs</Link>
      </div>

      {matrix.vendors.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#141413]/10 p-10 text-center text-xs text-[#63615B]">No itemized vendor quotes submitted yet.</div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#141413]/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F3EF] border-b border-[#141413]/10">
              <tr>
                <th className="p-4 sticky left-0 bg-[#F4F3EF] min-w-[220px]">BOQ Line Item</th>
                {matrix.vendors.map((v) => (
                  <th key={v.quoteId} className="p-4 min-w-[210px] align-top space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif text-base font-medium text-[#141413]">{v.supplierName}</span>
                      {v.quoteId === matrix.lowestTotalQuoteId && <Badge variant="success">Lowest Landed</Badge>}
                    </div>
                    <p className="text-[11px] font-normal text-[#63615B]">{v.proformaNumber} · {v.leadTimeDays}d lead</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141413]/8">
              {matrix.rows.map((row) => (
                <tr key={row.rfqLineItemId}>
                  <td className="p-4 sticky left-0 bg-white font-medium text-[#141413]">
                    {row.itemName}
                    <span className="block text-[11px] font-normal text-[#63615B] tabular-figures">{row.quantity} {row.unitOfMeasure}</span>
                  </td>
                  {matrix.vendors.map((v) => {
                    const cell = row.cells.find((c) => c.quoteId === v.quoteId);
                    return (
                      <td key={v.quoteId} className={cn('p-4 tabular-figures', row.lowestUnitPriceQuoteId === v.quoteId && 'bg-[#E9EFEA] text-[#1B3B32] font-semibold')}>
                        ৳{cell?.unitPrice?.toLocaleString() ?? '—'} / {row.unitOfMeasure}
                        <span className="block text-[11px] font-normal opacity-80">Line: ৳{cell?.lineTotal?.toLocaleString() ?? '—'}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="bg-[#FAF9F6] font-semibold">
                <td className="p-4 sticky left-0 bg-[#FAF9F6]">Freight + VAT + Grand Total</td>
                {matrix.vendors.map((v) => (
                  <td key={v.quoteId} className="p-4 space-y-2 tabular-figures">
                    <div className="text-[11px] font-normal text-[#63615B]">Ship: ৳{v.shippingCost.toLocaleString()} · VAT: ৳{v.vatAmount.toLocaleString()}</div>
                    <div className="font-serif text-xl text-[#141413]">৳{v.totalAmount.toLocaleString()}</div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button type="button" onClick={() => handleDownloadPdf(v.quoteId, v.proformaNumber)} className="inline-flex items-center gap-1 rounded-full border border-[#141413]/15 bg-white px-2.5 py-1 text-[10px] cursor-pointer"><FileDown className="w-3 h-3" /> PDF</button>
                      <button type="button" onClick={() => quotesApi.updateQuoteStatus(rfqId, v.quoteId, 'SHORTLISTED').then(refreshMatrix)} className="inline-flex items-center gap-1 rounded-full bg-[#1B3B32] text-[#FAF9F6] px-2.5 py-1 text-[10px] cursor-pointer"><CheckCircle2 className="w-3 h-3" /> Shortlist</button>
                      <button type="button" onClick={() => quotesApi.requestRevision(rfqId, v.quoteId, 'Please optimize landed freight cost').then(refreshMatrix)} className="inline-flex items-center gap-1 rounded-full border border-[#8B6B43]/30 text-[#8B6B43] px-2.5 py-1 text-[10px] cursor-pointer"><RotateCcw className="w-3 h-3" /> Revise</button>
                      <button type="button" onClick={() => ordersApi.createFromQuote(v.quoteId).then((po) => router.push(`/orders/${po.id}`)).catch(() => toast.error('Unable to issue PO.'))} className="inline-flex items-center gap-1 rounded-full bg-[#141413] text-[#FAF9F6] px-2.5 py-1 text-[10px] cursor-pointer">Issue PO <ArrowUpRight className="w-3 h-3" /></button>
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
