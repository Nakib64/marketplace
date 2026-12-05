'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { usePublicCategories } from '@/features/products/hooks/useProducts';
import type { Incoterms } from '@/features/products/types/product.types';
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
    title: '', notes: '', categoryId: '', deliveryCity: 'Dhaka', deliveryAddress: '',
    incoterms: 'EXW' as Incoterms, visibility: 'BROADCAST' as RfqVisibility, isSealedBid: true,
    preferredPaymentTerms: '30% Advance Escrow / 70% Upon GRN',
    bidDeadline: futureIsoDate(7),
    deliveryDeadline: futureIsoDate(21),
  }));

  const [lineItems, setLineItems] = useState<Array<Omit<RfqLineItemPayload, 'id'>>>(() => {
    if (fromBasket && basketItems.length) {
      return basketItems.map((b) => ({
        productId: b.productId, itemName: b.title, skuOrPartNo: b.sku,
        quantity: b.desiredQty, unitOfMeasure: b.uom, targetUnitPrice: b.targetUnitPrice, referenceImageUrl: b.imageUrl,
      }));
    }
    if (prefillSku) {
      return [{ itemName: `Catalog SKU ${prefillSku}`, skuOrPartNo: prefillSku, quantity: prefillQty || 100, unitOfMeasure: 'pcs' }];
    }
    return [{ itemName: '', quantity: 500, unitOfMeasure: 'pcs' }];
  });
  const [submitting, setSubmitting] = useState(false);

  if (!activeOrgId) return <div className="max-w-4xl mx-auto py-8"><CreateOrganizationPrompt /></div>;
  const categoryId = form.categoryId || categories[0]?.id || undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await rfqsApi.createBuyerRfq({
        title: form.title, notes: form.notes || undefined, categoryId, visibility: form.visibility,
        deliveryCity: form.deliveryCity, deliveryAddress: form.deliveryAddress, incoterms: form.incoterms,
        bidDeadline: new Date(`${form.bidDeadline}T18:00:00Z`).toISOString(),
        deliveryDeadline: new Date(`${form.deliveryDeadline}T18:00:00Z`).toISOString(),
        isSealedBid: form.isSealedBid, preferredPaymentTerms: form.preferredPaymentTerms || undefined, lineItems,
      });
      if (fromBasket) clearBasket();
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['buyer-rfqs'] }), queryClient.invalidateQueries({ queryKey: ['rfqs'] })]);
      toast.success('Multi-line BOQ RFQ published cleanly.');
      router.push('/buyer/rfqs');
    } catch {
      toast.error('Failed to publish RFQ. Verify deadlines and organization procurement role.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Procurement Tender Builder</p>
        <h1 className="font-serif text-3xl font-medium text-[#141413]">Launch Multi-Line BOQ RFQ</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl bg-white border border-[#141413]/10 p-6">
        <Input label="Tender Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Q1 Export Packaging & Fastener Replenishment" />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Category</label>
          <select value={categoryId || ''} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm">
            {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
        </div>
        <Input label="Delivery City" required value={form.deliveryCity} onChange={(e) => setForm({ ...form, deliveryCity: e.target.value })} />
        <Input label="Delivery Warehouse / Site" required value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} placeholder="Plot 18, Savar EPZ, Dhaka" />
        <Input label="Bid Closing Date" type="date" required value={form.bidDeadline} onChange={(e) => setForm({ ...form, bidDeadline: e.target.value })} />
        <Input label="Required Delivery Date" type="date" required value={form.deliveryDeadline} onChange={(e) => setForm({ ...form, deliveryDeadline: e.target.value })} />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Incoterms</label>
          <select value={form.incoterms} onChange={(e) => setForm({ ...form, incoterms: e.target.value as Incoterms })} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm">
            {(['EXW', 'FOB', 'CIF', 'DDP'] as const).map((term) => <option key={term} value={term}>{term}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3 pt-6">
          <input id="sealedBid" type="checkbox" checked={form.isSealedBid} onChange={(e) => setForm({ ...form, isSealedBid: e.target.checked })} className="accent-[#141413]" />
          <label htmlFor="sealedBid" className="text-xs font-medium text-[#141413]">Enable Sealed-Bid Protection Until Deadline</label>
        </div>
      </div>

      <BoqLineItemsEditor items={lineItems} onChange={setLineItems} />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.push('/buyer/rfqs')}>Cancel</Button>
        <Button type="submit" isLoading={submitting}>Publish Sealed RFQ</Button>
      </div>
    </form>
  );
}
