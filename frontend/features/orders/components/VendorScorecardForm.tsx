'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { ordersApi } from '../api/ordersApi';

const AXES = [
  { key: 'qualityRating', label: 'Product Spec & Material Quality' },
  { key: 'deliveryRating', label: 'On-Time Dispatch & Lead Adherence' },
  { key: 'communicationRating', label: 'Procurement & Merchandising Communication' },
  { key: 'documentationRating', label: 'Challan, Proforma & VAT Accuracy' },
] as const;

type ScoreState = {
  qualityRating: number;
  deliveryRating: number;
  communicationRating: number;
  documentationRating: number;
};

export function VendorScorecardForm({ poId }: { poId: string }) {
  const router = useRouter();
  const [scores, setScores] = useState<ScoreState>({
    qualityRating: 5,
    deliveryRating: 5,
    communicationRating: 5,
    documentationRating: 5,
  });
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await ordersApi.submitScorecard({ purchaseOrderId: poId, ...scores, feedback });
      toast.success('4-metric vendor scorecard published.');
      router.push(`/dashboard/orders/${poId}`);
    } catch {
      toast.error('Scorecard could not be submitted (requires COMPLETED PO & min 10-char feedback).');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[760px] mx-auto flex flex-col gap-6">
      <Link
        href={`/dashboard/orders/${poId}`}
        className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-on-surface w-fit"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
        <span className="font-label text-label-md">Back to Purchase Order</span>
      </Link>

      <form
        onSubmit={handleSubmit}
        className="p-8 rounded-md bg-surface-elevated border border-outline flex flex-col gap-6"
      >
        <div className="flex flex-col gap-2 pb-4 border-b border-outline">
          <span className="font-label text-label-sm uppercase text-coral-text">
            VERIFIED GRN SCORECARD · 4 PERFORMANCE AXES
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Rate Supplier Performance
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Score verified mill tolerances, dispatch punctuality, and Mushak 6.3 documentation accuracy.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          {AXES.map((axis) => {
            const current = scores[axis.key];
            return (
              <div
                key={axis.key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline last:border-b-0 last:pb-0"
              >
                <span className="font-label text-label-md text-on-surface">{axis.label}</span>
                <div className="flex items-center gap-2" role="group" aria-label={axis.label}>
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const active = starVal <= current;
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setScores((s) => ({ ...s, [axis.key]: starVal }))}
                        aria-label={`${starVal} out of 5`}
                        aria-pressed={active}
                        className={cn(
                          'w-10 h-10 rounded-sm border flex items-center justify-center transition-colors duration-state-change cursor-pointer',
                          active
                            ? 'border-outline bg-surface-secondary text-saffron'
                            : 'border-outline bg-surface text-on-surface-muted hover:text-on-surface'
                        )}
                      >
                        <span
                          className="material-symbols-outlined text-[22px]"
                          style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          star
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="scorecard-feedback" className="font-label text-label-md text-on-surface">
            Material Tolerance, Packaging &amp; Challan Reliability *
          </label>
          <textarea
            id="scorecard-feedback"
            rows={5}
            minLength={10}
            required
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Document dimensional tolerance, export carton integrity, and Mushak 6.3 VAT challan accuracy..."
            className="w-full p-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.push(`/dashboard/orders/${poId}`)}>
            Cancel
          </Button>
          <Button type="submit" isLoading={submitting}>
            Submit Verified Scorecard
          </Button>
        </div>
      </form>
    </div>
  );
}
