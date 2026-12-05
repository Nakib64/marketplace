'use client';

import React, { useState } from 'react';
import { ShieldCheck, UploadCloud } from 'lucide-react';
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

export function GrnInspectionForm({ poId, remainingUnits, latestShipmentId, onUpdated }: GrnInspectionFormProps) {
  const [acceptedQty, setAcceptedQty] = useState(remainingUnits);
  const [rejectedQty, setRejectedQty] = useState(0);
  const [notes, setNotes] = useState('');
  const [inspectionPhotos, setInspectionPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handlePhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const uploaded = await productsApi.uploadProductImages(files.slice(0, 6));
    setInspectionPhotos(uploaded.map((u) => u.url));
    toast.success(`Attached ${uploaded.length} inspection photo(s).`);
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
    <form onSubmit={handleSubmit} className="rounded-2xl bg-[#E9EFEA] border border-[#C9DBD0] p-6 space-y-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1B3B32]">Warehouse Inspection</p>
        <h2 className="font-serif text-xl font-medium text-[#141413]">Log Goods Receipt Note (GRN)</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Input label="Accepted Units" type="number" min={0} max={remainingUnits} required value={acceptedQty} onChange={(e) => setAcceptedQty(Number(e.target.value) || 0)} />
        <Input label="Rejected / Damaged Units" type="number" min={0} required value={rejectedQty} onChange={(e) => setRejectedQty(Number(e.target.value) || 0)} />
      </div>
      <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Quality inspection remarks, batch seal check, packaging condition..." className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2 text-xs" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex items-center gap-2 rounded-full border border-[#141413]/20 bg-white px-4 py-2 text-xs font-medium cursor-pointer">
          <UploadCloud className="w-3.5 h-3.5" /> {inspectionPhotos.length ? `${inspectionPhotos.length} Photos Attached ✓` : 'Upload Unloading Photos'}
          <input type="file" multiple accept="image/*" onChange={handlePhotos} className="hidden" />
        </label>
        <Button type="submit" isLoading={submitting} leftIcon={<ShieldCheck className="w-4 h-4" />}>
          Release Accepted Milestone Funds
        </Button>
      </div>
    </form>
  );
}
