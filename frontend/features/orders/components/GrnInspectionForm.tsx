'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { productsApi } from '@/features/products/api/productsApi';
import { ordersApi } from '../api/ordersApi';

interface GrnInspectionFormProps {
  poId: string;
  remainingUnits: number;
  latestShipmentId?: string;
  onUpdated: () => void;
}

export function GrnInspectionForm({
  poId,
  remainingUnits,
  latestShipmentId,
  onUpdated,
}: GrnInspectionFormProps) {
  const [acceptedQty, setAcceptedQty] = useState(remainingUnits);
  const [rejectedQty, setRejectedQty] = useState(0);
  const [notes, setNotes] = useState('');
  const [inspectionPhotos, setInspectionPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handlePhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const uploaded = await productsApi.uploadProductImages(files.slice(0, 6));
      setInspectionPhotos(uploaded.map((u) => u.url));
      toast.success(`Attached ${uploaded.length} inspection photo(s).`);
    } catch {
      toast.error('Unable to upload inspection photos.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await ordersApi.submitGrn(poId, {
        shipmentId: latestShipmentId,
        acceptedQty: Number(acceptedQty),
        rejectedQty: Number(rejectedQty),
        notes: notes || undefined,
        inspectionPhotos,
      });
      toast.success('Goods Receipt Note recorded and milestone escrow updated.');
      onUpdated();
    } catch {
      toast.error('Could not record GRN. Verify accepted units do not exceed remaining balance.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md bg-jade-tint/50 border border-jade/25 p-6 flex flex-col gap-5"
    >
      <div className="flex flex-col gap-0.5 border-b border-jade/20 pb-4">
        <span className="font-label text-label-sm uppercase text-jade-text">WAREHOUSE INSPECTION</span>
        <h2 className="font-headline text-headline-sm text-on-surface">Log Goods Receipt Note (GRN)</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label={`Accepted Units (Max ${remainingUnits}) *`}
          type="number"
          min={0}
          max={remainingUnits}
          required
          value={acceptedQty}
          onChange={(e) => setAcceptedQty(Number(e.target.value) || 0)}
        />
        <Input
          label="Rejected / Damaged Units *"
          type="number"
          min={0}
          required
          value={rejectedQty}
          onChange={(e) => setRejectedQty(Number(e.target.value) || 0)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="grn-notes" className="font-label text-label-md text-on-surface">
          QC Inspector Notes
        </label>
        <textarea
          id="grn-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Burst strength, moisture check, batch seal verification, packaging condition..."
          className="w-full p-3.5 rounded-sm bg-surface-elevated border border-outline text-body-sm text-on-surface focus:border-primary focus:outline-none focus:ring-0"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-elevated px-4 py-2 font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span>
          {inspectionPhotos.length ? `${inspectionPhotos.length} Photos Attached ✓` : 'Upload Unloading Photos'}
          <input type="file" multiple accept="image/*" onChange={handlePhotos} className="hidden" />
        </label>
        <Button
          type="submit"
          isLoading={submitting}
          leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">fact_check</span>}
        >
          Accept GRN &amp; Release Milestone Funds
        </Button>
      </div>
    </form>
  );
}
