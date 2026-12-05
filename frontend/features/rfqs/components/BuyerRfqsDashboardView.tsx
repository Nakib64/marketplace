'use client';

import React from 'react';
import Link from 'next/link';
import { PlusCircle, BarChart3, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { useBuyerRfqs } from '../hooks/useRfqs';

export function BuyerRfqsDashboardView() {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: rfqs = [], isLoading } = useBuyerRfqs(Boolean(activeOrgId));

  if (!activeOrgId) {
    return <div className="max-w-4xl mx-auto py-8"><CreateOrganizationPrompt /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#141413]/8 pb-6">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Corporate Sourcing Workspace</p>
          <h1 className="font-serif text-3xl font-medium text-[#141413]">Multi-Line RFQs & Sealed Tenders</h1>
        </div>
        <Link href="/buyer/rfqs/new" className="w-fit inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-5 py-2.5 text-xs font-medium hover:bg-[#262523]">
          <PlusCircle className="w-4 h-4" /> Launch BOQ RFQ
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-2xl bg-[#F4F3EF] animate-pulse" />)}</div>
      ) : rfqs.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#141413]/10 p-12 text-center space-y-4">
          <h2 className="font-serif text-2xl text-[#141413]">No Corporate RFQs Published Yet</h2>
          <p className="text-xs text-[#63615B] max-w-md mx-auto">Add verified SKUs to your BOQ basket or upload a CSV bill of quantities to receive itemized vendor bids.</p>
          <Link href="/buyer/rfqs/new" className="inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-6 py-2.5 text-xs font-medium">
            Create First BOQ RFQ
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rfqs.map((rfq) => (
            <div key={rfq.id} className="rounded-2xl bg-white border border-[#141413]/10 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{rfq.rfqNumber}</Badge>
                  <Badge variant={rfq.status === 'OPEN' ? 'success' : 'warning'} withDot>{rfq.status}</Badge>
                  {rfq.isSealedBid && <Badge variant="info">Sealed</Badge>}
                </div>
                <p className="font-serif text-xl font-medium text-[#141413]">{rfq.title}</p>
                <p className="text-xs text-[#63615B] tabular-figures">
                  {rfq.lineItemCount ?? rfq.lineItems?.length ?? 0} Line Items · {rfq.quoteCount ?? 0} Vendor Quotes · Closes {new Date(rfq.bidDeadline).toLocaleDateString()}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/buyer/rfqs/${rfq.id}/quotes`} className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] text-[#FAF9F6] px-4 py-2 text-xs font-medium hover:bg-[#262523]">
                  <BarChart3 className="w-3.5 h-3.5" /> Comparison Matrix
                </Link>
                <Link href={`/rfqs/${rfq.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/15 px-3.5 py-2 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF]">
                  View <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
