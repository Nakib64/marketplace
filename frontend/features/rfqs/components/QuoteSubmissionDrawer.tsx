'use client';

import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { SlideOverDrawer } from '@/components/motion/SlideOverDrawer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { rfqsApi, quotesApi } from '../api/rfqsApi';
import type { RfqItem } from '../types/rfq.types';

interface QuoteSubmissionDrawerProps {
  rfq: RfqItem;
  open: boolean;
  onClose: () => void;
}

const defaultFutureDate = (daysAhead: number) =>
  new Date(Date.now() + daysAhead * 86400_000).toISOString().slice(0, 10);

export function QuoteSubmissionDrawer({ rfq, open, onClose }: QuoteSubmissionDrawerProps) {
  const queryClient = useQueryClient();
  const [unitPrices, setUnitPrices] = useState<Record<string, number>>(() =>
    Object.fromEntries(rfq.lineItems.map((l) => [l.id || '', l.targetUnitPrice || 50]))
  );
  const [shippingCost, setShippingCost] = useState(500);
  const [vatPercent, setVatPercent] = useState(7.5);
  const [leadTimeDays, setLeadTimeDays] = useState(10);
  const [validUntil, setValidUntil] = useState(() => defaultFutureDate(30));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = rfq.lineItems.reduce((sum, line) => sum + (unitPrices[line.id || ''] || 0) * line.quantity, 0);
  const vatAmount = Math.round(subtotal * (vatPercent / 100) * 100) / 100;
  const grandTotal = Math.round((subtotal + shippingCost + vatAmount) * 100) / 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await quotesApi.submitQuote({
        rfqId: rfq.id, shippingCost, vatPercent, leadTimeDays,
        validUntil: new Date(`${validUntil}T18:00:00Z`).toISOString(), notes: notes || undefined,
        lineItems: rfq.lineItems.map((l) => ({
          rfqLineItemId: l.id || '', unitPrice: Number(unitPrices[l.id || ''] || 1), moq: l.quantity,
        })),
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['rfqs', 'detail', rfq.slug] }),
        queryClient.invalidateQueries({ queryKey: ['rfqs', 'matrix', rfq.id] }),
        rfqsApi.getDetail(rfq.slug),
      ]);
      toast.success('Itemized Proforma Quote submitted cleanly.');
      onClose();
    } catch {
      toast.error('Failed to submit quote. Verify supplier organization role and active tender status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SlideOverDrawer open={open} onClose={onClose} title="Submit Itemized Quote" subtitle={rfq.rfqNumber}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-3">
          {rfq.lineItems.map((line) => (
            <div key={line.id} className="rounded-xl bg-[#F4F3EF] p-3.5 space-y-2 border border-[#141413]/8">
              <div className="flex justify-between text-xs font-medium text-[#141413]">
                <span>{line.itemName}</span>
                <span className="tabular-figures">{line.quantity} {line.unitOfMeasure}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#63615B]">Unit Price (৳):</span>
                <input type="number" step="0.01" min="0.01" required value={unitPrices[line.id || ''] ?? ''} onChange={(e) => setUnitPrices({ ...unitPrices, [line.id || '']: Number(e.target.value) })} className="flex-1 rounded-lg border border-[#141413]/15 bg-white px-2.5 py-1.5 text-xs tabular-figures" />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Shipping / Freight (৳)" type="number" min={0} step="0.01" value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value) || 0)} />
          <Input label="VAT (%)" type="number" min={0} max={100} step="0.1" value={vatPercent} onChange={(e) => setVatPercent(Number(e.target.value) || 0)} />
          <Input label="Lead Time (Days)" type="number" min={1} value={leadTimeDays} onChange={(e) => setLeadTimeDays(Number(e.target.value) || 1)} />
          <Input label="Quote Valid Until" type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
        </div>

        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Packaging notes, payment expectations, warranty..." className="w-full rounded-xl border border-[#141413]/14 px-3 py-2 text-xs" />

        <div className="rounded-xl bg-[#141413] text-[#FAF9F6] p-4 flex items-center justify-between text-xs">
          <span>Calculated Landed Total</span>
          <span className="font-serif text-xl tabular-figures">৳{grandTotal.toLocaleString()}</span>
        </div>

        <Button type="submit" isLoading={submitting} className="w-full">Submit Proforma Quote</Button>
      </form>
    </SlideOverDrawer>
  );
}
