'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { useOrdersList } from '../hooks/useOrders';

export function OrdersListView() {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: orders = [], isLoading } = useOrdersList(Boolean(activeOrgId));

  if (!activeOrgId) return <div className="max-w-4xl mx-auto py-8"><CreateOrganizationPrompt /></div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#141413]/8 pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Escrow & Fulfillment</p>
          <h1 className="font-serif text-3xl font-medium text-[#141413]">Purchase Orders & GRN Ledger</h1>
        </div>
        <Link href="/buyer/approvals" className="w-fit rounded-full border border-[#141413]/20 px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF]">
          Finance Approval Queue →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 rounded-2xl bg-[#F4F3EF] animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#141413]/10 p-12 text-center space-y-3">
          <h2 className="font-serif text-2xl text-[#141413]">No Purchase Orders Yet</h2>
          <p className="text-xs text-[#63615B]">Award a vendor quote from a BOQ Comparison Matrix or place a direct catalog SKU order.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((po) => (
            <Link key={po.id} href={`/orders/${po.id}`} className="rounded-2xl bg-white border border-[#141413]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#141413]/30 transition-colors">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{po.poNumber}</Badge>
                  <Badge variant={po.status === 'COMPLETED' ? 'success' : 'warning'} withDot>{po.status}</Badge>
                  <span className="text-[11px] text-[#63615B]">{po.buyerOrgId === activeOrgId ? 'Buyer PO' : 'Supplier Fulfillment'}</span>
                </div>
                <p className="font-serif text-lg font-medium text-[#141413]">
                  {po.buyerOrg?.tradeName || po.buyerOrg?.legalName} → {po.supplierOrg?.tradeName || po.supplierOrg?.legalName}
                </p>
              </div>
              <div className="text-right space-y-0.5 tabular-figures">
                <p className="font-serif text-xl font-medium text-[#141413]">৳{Number(po.escrowAmount).toLocaleString()}</p>
                <p className="text-[11px] text-[#63615B] inline-flex items-center gap-1">Released ৳{Number(po.releasedAmount).toLocaleString()} <ArrowUpRight className="w-3 h-3" /></p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
