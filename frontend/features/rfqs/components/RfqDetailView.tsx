'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Lock, MapPin, ShieldCheck, BarChart3 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRfqDetail } from '../hooks/useRfqs';
import { QuoteSubmissionDrawer } from './QuoteSubmissionDrawer';
import { RfqClarificationsPanel } from './RfqClarificationsPanel';

export function RfqDetailView({ slug }: { slug: string }) {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: rfq, isLoading } = useRfqDetail(slug);
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (isLoading) return <div className="max-w-6xl mx-auto p-10 text-sm text-[#63615B]">Loading tender dossier...</div>;
  if (!rfq) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-serif text-3xl text-[#141413]">RFQ Tender Not Found</h1>
        <Link href="/rfqs" className="text-xs font-medium underline">Back to Open RFQs</Link>
      </div>
    );
  }

  const isBuyerOwner = activeOrgId === rfq.buyerOrg?.id;

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-6 md:px-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#141413]/8 pb-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{rfq.rfqNumber}</Badge>
              <Badge variant={rfq.status === 'OPEN' ? 'success' : 'warning'} withDot>{rfq.status}</Badge>
              {rfq.isSealedBid && <Badge variant="info" icon={<Lock className="w-3 h-3" />}>Sealed Bid</Badge>}
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-medium text-[#141413]">{rfq.title}</h1>
            <p className="text-xs text-[#63615B] flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#8B6B43]" /> {rfq.deliveryCity} · {rfq.incoterms}</span>
              <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#1B3B32]" /> {rfq.buyerOrg?.tradeName || rfq.buyerOrg?.legalName}</span>
              <span className="tabular-figures">Bid Deadline: {new Date(rfq.bidDeadline).toLocaleDateString()}</span>
            </p>
          </div>
          {isBuyerOwner ? (
            <Link href={`/buyer/rfqs/${rfq.id}/quotes`} className="w-fit inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-5 py-2.5 text-xs font-medium">
              <BarChart3 className="w-4 h-4" /> Open Comparison Matrix ({rfq.quoteCount ?? 0})
            </Link>
          ) : (
            <Button onClick={() => setDrawerOpen(true)} disabled={!activeOrgId}>
              {activeOrgId ? 'Submit Itemized Quote' : 'Sign In with Org to Bid'}
            </Button>
          )}
        </div>

        <div className="rounded-2xl bg-white border border-[#141413]/10 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F3EF] text-[11px] uppercase tracking-[0.12em] text-[#63615B]">
              <tr>
                <th className="p-4">Line Item / Spec</th>
                <th className="p-4">SKU</th>
                <th className="p-4 text-right">Quantity</th>
                <th className="p-4 text-right">Target Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141413]/8">
              {rfq.lineItems.map((line) => (
                <tr key={line.id || line.itemName}>
                  <td className="p-4">
                    <p className="font-medium text-[#141413]">{line.itemName}</p>
                    {line.specifications && <p className="text-[11px] text-[#63615B] mt-0.5">{line.specifications}</p>}
                  </td>
                  <td className="p-4 text-[#63615B]">{line.skuOrPartNo || 'Custom'}</td>
                  <td className="p-4 text-right font-semibold tabular-figures">{line.quantity.toLocaleString()} {line.unitOfMeasure}</td>
                  <td className="p-4 text-right tabular-figures text-[#63615B]">{line.targetUnitPrice ? `৳${Number(line.targetUnitPrice).toLocaleString()}` : 'Open Bid'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <RfqClarificationsPanel rfqId={rfq.id} rfqSlug={rfq.slug} clarifications={rfq.clarifications || []} canAsk={!isBuyerOwner && Boolean(activeOrgId)} />
      </div>

      <QuoteSubmissionDrawer rfq={rfq} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </div>
  );
}
