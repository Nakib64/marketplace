'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { ordersApi } from '../api/ordersApi';

const AXES = [
  { key: 'qualityRating', label: 'Product Spec & Material Quality' },
  { key: 'deliveryRating', label: 'On-Time Dispatch & Lead Adherence' },
  { key: 'communicationRating', label: 'Procurement & Merchandising Communication' },
  { key: 'documentationRating', label: 'Challan, Proforma & VAT Accuracy' },
] as const;

export function VendorScorecardForm({ poId }: { poId: string }) {
  const router = useRouter();
  const [scores, setScores] = useState({ qualityRating: 5, deliveryRating: 5, communicationRating: 5, documentationRating: 5 });
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await ordersApi.submitScorecard({ purchaseOrderId: poId, ...scores, feedback });
      toast.success('4-metric vendor scorecard published.');
      router.push(`/orders/${poId}`);
    } catch {
      toast.error('Scorecard could not be submitted (requires COMPLETED PO & min 10-char feedback).');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Verified Fulfillment Scorecard</p>
        <h1 className="font-serif text-3xl font-medium text-[#141413]">Rate Supplier Performance</h1>
      </div>

      <div className="rounded-2xl bg-white border border-[#141413]/10 p-6 space-y-4">
        {AXES.map((axis) => (
          <div key={axis.key} className="flex items-center justify-between gap-4">
            <label className="text-xs font-medium text-[#141413]">{axis.label}</label>
            <select
              value={scores[axis.key]}
              onChange={(e) => setScores({ ...scores, [axis.key]: Number(e.target.value) })}
              className="rounded-xl border border-[#141413]/15 px-3 py-1.5 text-xs font-semibold tabular-figures"
            >
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </select>
          </div>
        ))}
        <textarea rows={4} minLength={10} required value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Share material tolerancing, packaging reliability, and challan verification notes..." className="w-full rounded-xl border border-[#141413]/14 p-3 text-xs" />
        <Button type="submit" isLoading={submitting}>Submit Verified Scorecard</Button>
      </div>
    </form>
  );
}
