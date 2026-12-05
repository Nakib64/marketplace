'use client';

import React from 'react';
import Link from 'next/link';
import { FileDown, Star } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { ordersApi } from '../api/ordersApi';
import { useOrderDetail } from '../hooks/useOrders';
import { BankTransferProofForm } from './BankTransferProofForm';
import { GrnInspectionForm } from './GrnInspectionForm';
import { PoMilestoneTimeline } from './PoMilestoneTimeline';
import { ShipmentDispatchForm } from './ShipmentDispatchForm';

export function OrderDetailView({ poId }: { poId: string }) {
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: po, isLoading } = useOrderDetail(poId);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['orders', 'detail', poId] });

  const downloadPdf = async (kind: 'po' | 'invoice') => {
    try {
      const blob = await ordersApi.downloadPdf(poId, kind);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${kind === 'invoice' ? 'INV' : 'PO'}-${po?.poNumber || poId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Unable to download document PDF.');
    }
  };

  if (isLoading) return <div className="max-w-6xl mx-auto p-10 text-sm text-[#63615B]">Loading Purchase Order...</div>;
  if (!po) return <div className="max-w-4xl mx-auto p-12 text-center text-sm text-[#63615B]">Purchase Order not found.</div>;

  const isBuyer = activeOrgId === po.buyerOrgId;
  const isSupplier = activeOrgId === po.supplierOrgId;
  const orderedUnits = (po.lineItems || []).reduce((s, l) => s + l.quantity, 0);
  const acceptedUnits = (po.grns || []).reduce((s, g) => s + g.acceptedQty, 0);
  const remainingUnits = Math.max(0, orderedUnits - acceptedUnits);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 md:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#141413]/8 pb-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{po.poNumber}</Badge>
            <Badge variant={po.status === 'COMPLETED' ? 'success' : 'warning'} withDot>{po.status}</Badge>
            <Badge variant="info">{po.incoterms}</Badge>
          </div>
          <h1 className="font-serif text-3xl font-medium text-[#141413]">
            {po.buyerOrg?.tradeName || po.buyerOrg?.legalName} → {po.supplierOrg?.tradeName || po.supplierOrg?.legalName}
          </h1>
          <p className="text-xs text-[#63615B]">Ship To: {po.deliveryAddress}, {po.deliveryCity}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => downloadPdf('po')} leftIcon={<FileDown className="w-3.5 h-3.5" />}>PO PDF</Button>
          <Button variant="outline" size="sm" onClick={() => downloadPdf('invoice')} leftIcon={<FileDown className="w-3.5 h-3.5" />}>VAT Invoice PDF</Button>
          {po.status === 'COMPLETED' && isBuyer && (
            <Link href={`/orders/${po.id}/review`} className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] text-[#FAF9F6] px-4 py-2 text-xs font-medium"><Star className="w-3.5 h-3.5" /> Rate Vendor</Link>
          )}
        </div>
      </div>

      {po.milestones && <PoMilestoneTimeline milestones={po.milestones} />}

      {isBuyer && po.status === 'PENDING_INTERNAL_APPROVAL' && (
        <div className="rounded-2xl bg-[#F3EDE4] border border-[#E3D5C1] p-5 flex items-center justify-between gap-4">
          <p className="text-xs font-medium text-[#141413]">Pending Finance Approver sign-off before funding escrow.</p>
          <Button size="sm" onClick={() => ordersApi.approveOrder(po.id).then(refresh)}>Approve PO</Button>
        </div>
      )}

      {isBuyer && po.status === 'AWAITING_FUNDING' && <BankTransferProofForm poId={po.id} escrowAmount={Number(po.escrowAmount)} onUpdated={refresh} />}
      {isSupplier && ['FUNDED', 'IN_PRODUCTION', 'PARTIALLY_RECEIVED'].includes(po.status) && (
        <ShipmentDispatchForm poId={po.id} showProductionStart={po.status === 'FUNDED'} onUpdated={refresh} />
      )}
      {isBuyer && ['FUNDED', 'IN_PRODUCTION', 'DISPATCHED', 'PARTIALLY_RECEIVED'].includes(po.status) && remainingUnits > 0 && (
        <GrnInspectionForm poId={po.id} remainingUnits={remainingUnits} latestShipmentId={po.shipments?.[0]?.id} onUpdated={refresh} />
      )}

      <div className="rounded-2xl bg-white border border-[#141413]/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4F3EF] text-[11px] uppercase tracking-[0.12em] text-[#63615B]">
            <tr><th className="p-4">Line Item</th><th className="p-4 text-right">Qty</th><th className="p-4 text-right">Unit Price</th><th className="p-4 text-right">Total</th></tr>
          </thead>
          <tbody className="divide-y divide-[#141413]/8 tabular-figures">
            {(po.lineItems || []).map((l) => (
              <tr key={l.id}>
                <td className="p-4 font-medium text-[#141413]">{l.itemName}</td>
                <td className="p-4 text-right">{l.quantity} {l.unitOfMeasure}</td>
                <td className="p-4 text-right">৳{Number(l.unitPrice).toLocaleString()}</td>
                <td className="p-4 text-right font-semibold">৳{Number(l.lineTotal).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
