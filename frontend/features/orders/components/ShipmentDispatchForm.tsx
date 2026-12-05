'use client';

import React, { useState } from 'react';
import { Truck, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { productsApi } from '@/features/products/api/productsApi';
import { ordersApi } from '../api/ordersApi';

interface ShipmentDispatchFormProps {
  poId: string;
  showProductionStart: boolean;
  onUpdated: () => void;
}

export function ShipmentDispatchForm({ poId, showProductionStart, onUpdated }: ShipmentDispatchFormProps) {
  const [carrierName, setCarrierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [vehicleOrWaybill, setVehicleOrWaybill] = useState('');
  const [challanUrl, setChallanUrl] = useState('');
  const [packagePhotos, setPackagePhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChallan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await productsApi.uploadSpecSheet(file);
    setChallanUrl(res.url);
    toast.success('Delivery challan PDF uploaded.');
  };

  const handlePhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const uploaded = await productsApi.uploadProductImages(files.slice(0, 4));
    setPackagePhotos(uploaded.map((u) => u.url));
    toast.success(`Attached ${uploaded.length} dispatch photo(s).`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await ordersApi.logShipment(poId, { carrierName, trackingNumber, vehicleOrWaybill: vehicleOrWaybill || undefined, challanUrl: challanUrl || undefined, packagePhotos });
      toast.success('Shipment dispatched and buyer notified for GRN inspection.');
      onUpdated();
    } catch {
      toast.error('Failed to log shipment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#141413]/10 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B6B43]">Supplier Dispatch Console</p>
          <h2 className="font-serif text-xl font-medium text-[#141413]">Log Production & Freight Challan</h2>
        </div>
        {showProductionStart && (
          <Button type="button" variant="outline" onClick={() => ordersApi.startProduction(poId).then(onUpdated)}>
            Mark In Production
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Input label="Carrier / Transport Line" required value={carrierName} onChange={(e) => setCarrierName(e.target.value)} placeholder="Sundarban Courier / Steadfast Heavy" />
        <Input label="Waybill / Tracking Number" required value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="WAY-2026-9910" />
        <Input label="Vehicle / Truck Reg (Optional)" value={vehicleOrWaybill} onChange={(e) => setVehicleOrWaybill(e.target.value)} placeholder="Dhaka Metro Ta-11-4821" />
        <div className="flex flex-wrap gap-2 items-end">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/20 px-4 py-2 text-xs font-medium cursor-pointer">
            <UploadCloud className="w-3.5 h-3.5" /> {challanUrl ? 'Challan ✓' : 'Attach Challan PDF'}
            <input type="file" accept="application/pdf,image/*" onChange={handleChallan} className="hidden" />
          </label>
          <label className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/20 px-4 py-2 text-xs font-medium cursor-pointer">
            {packagePhotos.length ? `${packagePhotos.length} Photos ✓` : 'Package Photos'}
            <input type="file" multiple accept="image/*" onChange={handlePhotos} className="hidden" />
          </label>
        </div>
        <div className="md:col-span-2">
          <Button type="submit" isLoading={submitting} leftIcon={<Truck className="w-4 h-4" />}>Confirm Shipment Dispatch</Button>
        </div>
      </form>
    </div>
  );
}
