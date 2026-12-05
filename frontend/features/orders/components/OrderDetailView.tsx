'use client';

import React from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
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

  if (isLoading) {
    return (
      <div className="flex flex-col gap-8 py-4">
        <div className="pb-6 border-b border-outline space-y-3">
          <div className="h-4 w-36 rounded bg-surface-secondary animate-pulse" />
          <div className="h-10 w-1/2 rounded bg-surface-secondary animate-pulse" />
          <div className="h-4 w-2/3 rounded bg-surface-secondary animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 h-72 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          <div className="lg:col-span-5 h-72 rounded-md bg-surface-secondary border border-outline animate-pulse" />
        </div>
      </div>
    );
  }
  if (!po) {
    return <div className="max-w-4xl mx-auto py-12 text-center font-body text-body-md text-on-surface-muted">Purchase Order not found.</div>;
  }

  const isBuyer = activeOrgId === po.buyerOrgId;
  const isSupplier = activeOrgId === po.supplierOrgId;
  const orderedUnits = (po.lineItems || []).reduce((s, l) => s + l.quantity, 0);
  const acceptedUnits = (po.grns || []).reduce((s, g) => s + g.acceptedQty, 0);
  const remainingUnits = Math.max(0, orderedUnits - acceptedUnits);
  const latestDeposit = po.depositProofs?.[0];
  const latestShipment = po.shipments?.[0];
  const latestGrn = po.grns?.[0];
  const latestInvoice = po.invoices?.[0];

  return (
    <div className="flex flex-col gap-8">
      {/* Header & Document Downloads */}
      <div className="flex flex-col gap-4 pb-6 border-b border-outline">
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-on-surface w-fit"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
          <span className="font-label text-label-md">Back to Purchase Orders</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-label text-label-md px-2.5 py-1 rounded-sm bg-surface-secondary border border-outline text-on-surface tabular-nums">
                {po.poNumber}
              </span>
              <span
                className={cn(
                  'font-label text-label-md px-2.5 py-1 rounded-full',
                  po.status === 'COMPLETED'
                    ? 'bg-jade-tint text-jade-text'
                    : po.status === 'DISPUTED'
                      ? 'bg-coral-tint text-coral-text'
                      : 'bg-surface-secondary text-primary'
                )}
              >
                {po.status}
              </span>
              <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface-muted">
                {po.incoterms} · {po.deliveryCity}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              {po.buyerOrg?.tradeName || po.buyerOrg?.legalName} →{' '}
              {po.supplierOrg?.tradeName || po.supplierOrg?.legalName}
            </h1>
            <p className="font-body text-body-sm text-on-surface-muted">
              Ship To: {po.deliveryAddress}, {po.deliveryCity}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => downloadPdf('po')}
              className="px-4 py-2 rounded-full border border-outline bg-surface-elevated font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
            >
              PO PDF
            </button>
            <button
              type="button"
              onClick={() => downloadPdf('invoice')}
              className="px-4 py-2 rounded-full border border-outline bg-surface-elevated font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
            >
              Commercial / VAT Invoice PDF
            </button>
            {po.status === 'COMPLETED' && isBuyer && (
              <Link
                href={`/dashboard/orders/${po.id}/review`}
                className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors duration-state-change"
              >
                Rate Vendor ↗
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Escrow Milestone Stepper */}
      {po.milestones && <PoMilestoneTimeline milestones={po.milestones} />}

      {/* Internal Approval Gate */}
      {isBuyer && po.status === 'PENDING_INTERNAL_APPROVAL' && (
        <div className="rounded-md bg-saffron-tint border border-saffron/30 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-label-sm uppercase text-saffron-text">TREASURY SIGN-OFF REQUIRED</span>
            <p className="font-body text-body-md text-on-surface">
              Pending Finance Approver authorization before funding escrow.
            </p>
          </div>
          <Button
            onClick={() =>
              ordersApi
                .approveOrder(po.id)
                .then(refresh)
                .catch(() => toast.error('Requires Finance Approver or Org Owner role.'))
            }
          >
            Approve PO
          </Button>
        </div>
      )}

      {/* Contextual Role Execution Forms */}
      {isBuyer && po.status === 'AWAITING_FUNDING' && (
        <BankTransferProofForm poId={po.id} escrowAmount={Number(po.escrowAmount)} onUpdated={refresh} />
      )}
      {isSupplier && ['FUNDED', 'IN_PRODUCTION', 'PARTIALLY_RECEIVED'].includes(po.status) && (
        <ShipmentDispatchForm
          poId={po.id}
          showProductionStart={po.status === 'FUNDED'}
          onUpdated={refresh}
        />
      )}
      {isBuyer &&
        ['FUNDED', 'IN_PRODUCTION', 'DISPATCHED', 'PARTIALLY_RECEIVED'].includes(po.status) &&
        remainingUnits > 0 && (
          <GrnInspectionForm
            poId={po.id}
            remainingUnits={remainingUnits}
            latestShipmentId={po.shipments?.[0]?.id}
            onUpdated={refresh}
          />
        )}

      {/* Line Items + Financial Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-4 overflow-x-auto">
          <h2 className="font-headline text-headline-sm text-on-surface">Contracted Line Items</h2>
          <table className="w-full text-left border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b border-outline text-on-surface-muted">
                <th className="py-2.5 pr-3"><span className="font-label text-label-sm uppercase">SKU &amp; Item</span></th>
                <th className="py-2.5 px-3 whitespace-nowrap"><span className="font-label text-label-sm uppercase">Qty</span></th>
                <th className="py-2.5 px-3 whitespace-nowrap"><span className="font-label text-label-sm uppercase">Unit Price</span></th>
                <th className="py-2.5 pl-3 text-right whitespace-nowrap"><span className="font-label text-label-sm uppercase">Line Total</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline tabular-nums">
              {(po.lineItems || []).map((l) => (
                <tr key={l.id}>
                  <td className="py-3 pr-3">
                    <span className="font-title text-title-md text-on-surface block">{l.itemName}</span>
                    {l.skuOrPartNo && (
                      <span className="font-body text-body-sm text-on-surface-muted">{l.skuOrPartNo}</span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-body text-body-sm text-on-surface">
                    {l.quantity.toLocaleString()} {l.unitOfMeasure}
                  </td>
                  <td className="py-3 px-3 font-body text-body-sm text-on-surface">
                    ${Number(l.unitPrice).toLocaleString()}
                  </td>
                  <td className="py-3 pl-3 text-right font-title text-title-md text-on-surface">
                    ${Number(l.lineTotal).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-4 p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-4 h-fit">
          <h2 className="font-headline text-headline-sm text-on-surface">Financial Breakdown</h2>
          <div className="flex flex-col gap-2.5 tabular-nums">
            <div className="flex justify-between">
              <span className="font-body text-body-sm text-on-surface-muted">Subtotal</span>
              <span className="font-body text-body-md text-on-surface">${Number(po.subtotal).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-body text-body-sm text-on-surface-muted">Tax / VAT</span>
              <span className="font-body text-body-md text-on-surface">${Number(po.vatAmount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-body text-body-sm text-on-surface-muted">{po.incoterms} Freight</span>
              <span className="font-body text-body-md text-on-surface">${Number(po.shippingCost).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-body text-body-sm text-on-surface-muted">Platform Fee</span>
              <span className="font-body text-body-md text-on-surface">${Number(po.platformFee).toLocaleString()}</span>
            </div>
            <div className="pt-3 border-t border-outline flex justify-between items-baseline">
              <span className="font-title text-title-md text-on-surface">Total Escrow</span>
              <span className="font-headline text-headline-sm text-primary">${Number(po.escrowAmount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="font-body text-body-sm text-on-surface-muted">Released to Supplier</span>
              <span className="font-title text-title-md text-jade-text">${Number(po.releasedAmount).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Timeline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">DEPOSIT PROOFS</span>
          <span className="font-title text-title-md text-on-surface tabular-nums">
            {latestDeposit
              ? `${latestDeposit.status} · $${Number(latestDeposit.amount).toLocaleString()}`
              : 'No ACH / Wire Proof Submitted'}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            {latestDeposit ? `${latestDeposit.bankName} · ${latestDeposit.transactionRef}` : po.paymentMethod}
          </span>
        </div>

        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">SHIPMENTS</span>
          <span className="font-title text-title-md text-on-surface tabular-nums">
            {po.shipments?.length ?? 0} Dispatch Recorded
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            {latestShipment ? `${latestShipment.carrierName} · #${latestShipment.trackingNumber}` : 'Awaiting dispatch'}
          </span>
        </div>

        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">GOODS RECEIPT NOTES</span>
          <span className="font-title text-title-md text-on-surface tabular-nums">
            {acceptedUnits.toLocaleString()} / {orderedUnits.toLocaleString()} Units Accepted
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            {latestGrn ? `Decision: ${latestGrn.decision}` : `${remainingUnits} units pending inspection`}
          </span>
        </div>

        <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">COMMERCIAL INVOICES</span>
          <span className="font-title text-title-md text-on-surface tabular-nums">
            {latestInvoice ? latestInvoice.invoiceNumber : 'Pending Issuance'}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            {latestInvoice ? `$${Number(latestInvoice.totalAmount).toLocaleString()} · Verified` : 'Auto-generated upon milestone release'}
          </span>
        </div>
      </div>
    </div>
  );
}
