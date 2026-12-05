'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { usePublicCategories } from '@/features/products/hooks/useProducts';
import type { Incoterms } from '@/features/products/types/product.types';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRfqCartStore } from '@/stores/useRfqCartStore';
import { rfqsApi } from '../api/rfqsApi';
import type { RfqLineItemPayload, RfqVisibility } from '../types/rfq.types';
import { BoqLineItemsEditor } from './BoqLineItemsEditor';

interface RfqFormViewProps {
  fromBasket?: boolean;
  prefillSku?: string;
  prefillQty?: number;
}

const futureIsoDate = (daysAhead: number) =>
  new Date(Date.now() + daysAhead * 86400_000).toISOString().slice(0, 10);

export function RfqFormView({ fromBasket, prefillSku, prefillQty }: RfqFormViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { items: basketItems, clearBasket } = useRfqCartStore();
  const { data: categories = [] } = usePublicCategories();

  const [form, setForm] = useState(() => ({
    title: '',
    notes: '',
    categoryId: '',
    deliveryCity: 'Dhaka',
    deliveryAddress: '',
    incoterms: 'EXW' as Incoterms,
    visibility: 'BROADCAST' as RfqVisibility,
    isSealedBid: true,
    preferredPaymentTerms: '30% Advance Escrow / 70% Upon GRN',
    bidDeadline: futureIsoDate(7),
    deliveryDeadline: futureIsoDate(21),
  }));

  const [lineItems, setLineItems] = useState<Array<Omit<RfqLineItemPayload, 'id'>>>(() => {
    if (fromBasket && basketItems.length) {
      return basketItems.map((b) => ({
        productId: b.productId,
        itemName: b.title,
        skuOrPartNo: b.sku,
        quantity: b.desiredQty,
        unitOfMeasure: b.uom,
        targetUnitPrice: b.targetUnitPrice,
        referenceImageUrl: b.imageUrl,
      }));
    }
    if (prefillSku) {
      return [{ itemName: `Catalog SKU ${prefillSku}`, skuOrPartNo: prefillSku, quantity: prefillQty || 100, unitOfMeasure: 'pcs' }];
    }
    return [{ itemName: '', quantity: 500, unitOfMeasure: 'pcs' }];
  });
  const [submitting, setSubmitting] = useState(false);

  if (!activeOrgId) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }

  const categoryId = form.categoryId || categories[0]?.id || undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await rfqsApi.createBuyerRfq({
        title: form.title,
        notes: form.notes || undefined,
        categoryId,
        visibility: form.visibility,
        deliveryCity: form.deliveryCity,
        deliveryAddress: form.deliveryAddress,
        incoterms: form.incoterms,
        bidDeadline: new Date(`${form.bidDeadline}T18:00:00Z`).toISOString(),
        deliveryDeadline: new Date(`${form.deliveryDeadline}T18:00:00Z`).toISOString(),
        isSealedBid: form.isSealedBid,
        preferredPaymentTerms: form.preferredPaymentTerms || undefined,
        lineItems,
      });
      if (fromBasket) clearBasket();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['buyer-rfqs'] }),
        queryClient.invalidateQueries({ queryKey: ['rfqs'] }),
      ]);
      toast.success('Multi-line BOQ RFQ published cleanly.');
      router.push('/dashboard/rfqs');
    } catch {
      toast.error('Failed to publish RFQ. Verify deadlines and organization procurement role.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[1160px] mx-auto flex flex-col gap-8 pb-16">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col gap-3 pb-6 border-b border-outline">
        <Link
          href="/dashboard/rfqs"
          className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-on-surface w-fit"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
          <span className="font-label text-label-md">Back to Buyer RFQs</span>
        </Link>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Launch Multi-Line BOQ RFQ
        </h1>
        <p className="font-body text-body-md text-on-surface-muted max-w-2xl">
          Define delivery incoterms, sealing rules, and Bill of Quantities (BOQ) line items for verified manufacturers to bid on.
        </p>
      </div>

      {/* Section 1: Tender Metadata & Logistics */}
      <section className="p-6 lg:p-8 rounded-md bg-surface-elevated border border-outline flex flex-col gap-6">
        <div className="flex items-center justify-between border-b border-outline pb-4">
          <h2 className="font-headline text-headline-sm text-on-surface">1. Tender Metadata &amp; Logistics</h2>
          <span className="font-label text-label-sm uppercase text-on-surface-muted">ALL AMOUNTS IN USD ($)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="tender-title" className="font-label text-label-md text-on-surface">Tender Title *</label>
            <input
              id="tender-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Q4 Export Apparel Packaging & 5-Ply Master Cartons — Gazipur"
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rfq-category" className="font-label text-label-md text-on-surface">Industrial Category</label>
            <select
              id="rfq-category"
              value={categoryId || ''}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="delivery-city" className="font-label text-label-md text-on-surface">Delivery City *</label>
            <input
              id="delivery-city"
              type="text"
              required
              value={form.deliveryCity}
              onChange={(e) => setForm({ ...form, deliveryCity: e.target.value })}
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="delivery-warehouse" className="font-label text-label-md text-on-surface">Delivery Warehouse / Site *</label>
            <input
              id="delivery-warehouse"
              type="text"
              required
              value={form.deliveryAddress}
              onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
              placeholder="Plot 18, Savar EPZ, Dhaka"
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="incoterms" className="font-label text-label-md text-on-surface">Incoterms</label>
            <select
              id="incoterms"
              value={form.incoterms}
              onChange={(e) => setForm({ ...form, incoterms: e.target.value as Incoterms })}
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            >
              {(['EXW', 'FOB', 'CIF', 'DDP'] as const).map((term) => (
                <option key={term} value={term}>{term}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bid-closing" className="font-label text-label-md text-on-surface">Bid Closing Date *</label>
              <input
                id="bid-closing"
                type="date"
                required
                value={form.bidDeadline}
                onChange={(e) => setForm({ ...form, bidDeadline: e.target.value })}
                className="w-full h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="req-delivery" className="font-label text-label-md text-on-surface">Required Delivery *</label>
              <input
                id="req-delivery"
                type="date"
                required
                value={form.deliveryDeadline}
                onChange={(e) => setForm({ ...form, deliveryDeadline: e.target.value })}
                className="w-full h-11 px-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="payment-terms" className="font-label text-label-md text-on-surface">Preferred Escrow Payment Terms</label>
            <input
              id="payment-terms"
              type="text"
              value={form.preferredPaymentTerms}
              onChange={(e) => setForm({ ...form, preferredPaymentTerms: e.target.value })}
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rfq-notes" className="font-label text-label-md text-on-surface">Commercial &amp; QC Remarks</label>
            <input
              id="rfq-notes"
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="AQL 2.5 inspection, Mushak 6.3 VAT challan required"
              className="w-full h-11 px-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>
        </div>

        {/* Visibility & Sealed Bid Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-outline">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Visibility Mode</span>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'BROADCAST', label: 'Public Broadcast' },
                  { id: 'DIRECT_INVITE', label: 'Direct Invite Only' },
                ] as const
              ).map((opt) => {
                const selected = form.visibility === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={cn(
                      'p-3.5 rounded-sm border flex items-center gap-2.5 cursor-pointer transition-colors duration-state-change',
                      selected ? 'border-primary bg-surface-secondary' : 'border-outline bg-surface'
                    )}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={selected}
                      onChange={() => setForm({ ...form, visibility: opt.id })}
                      className="accent-primary"
                    />
                    <span className="font-label text-label-md text-on-surface">{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <label className="p-4 rounded-sm bg-surface-secondary border border-outline flex items-center justify-between gap-4 cursor-pointer">
            <div className="flex flex-col gap-0.5">
              <span className="font-title text-title-md text-on-surface">Sealed Bid Encryption</span>
              <span className="font-body text-body-sm text-on-surface-muted">
                Supplier quotes remain locked until closing date or early unseal.
              </span>
            </div>
            <input
              id="sealedBid"
              type="checkbox"
              checked={form.isSealedBid}
              onChange={(e) => setForm({ ...form, isSealedBid: e.target.checked })}
              aria-label="Toggle Sealed Bid Encryption"
              className="w-5 h-5 rounded-sm accent-primary shrink-0"
            />
          </label>
        </div>
      </section>

      {/* Section 2: BOQ Line Items Editor */}
      <BoqLineItemsEditor items={lineItems} onChange={setLineItems} />

      {/* Footer Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => router.push('/dashboard/rfqs')} className="w-full sm:w-auto">
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={submitting}
          leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>}
          className="w-full sm:w-auto"
        >
          Publish Sealed RFQ
        </Button>
      </div>
    </form>
  );
}
