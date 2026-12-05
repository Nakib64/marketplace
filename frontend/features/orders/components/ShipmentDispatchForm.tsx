'use client';

import React, { useState } from 'react';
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
    try {
      const res = await productsApi.uploadSpecSheet(file);
      setChallanUrl(res.url);
      toast.success('Delivery challan PDF uploaded.');
    } catch {
      toast.error('Unable to upload challan document.');
    }
  };

  const handlePhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const uploaded = await productsApi.uploadProductImages(files.slice(0, 4));
      setPackagePhotos(uploaded.map((u) => u.url));
      toast.success(`Attached ${uploaded.length} dispatch photo(s).`);
    } catch {
      toast.error('Unable to upload dispatch photos.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await ordersApi.logShipment(poId, {
        carrierName,
        trackingNumber,
        vehicleOrWaybill: vehicleOrWaybill || undefined,
        challanUrl: challanUrl || undefined,
        packagePhotos,
      });
      toast.success('Shipment dispatched and buyer notified for GRN inspection.');
      onUpdated();
    } catch {
      toast.error('Failed to log shipment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-md bg-surface-elevated border border-outline p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline pb-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-sm uppercase text-primary">SUPPLIER DISPATCH CONSOLE</span>
          <h2 className="font-headline text-headline-sm text-on-surface">
            Log Production &amp; Freight Challan
          </h2>
        </div>
        {showProductionStart && (
          <Button
            type="button"
            variant="outline"
            onClick={() => ordersApi.startProduction(poId).then(onUpdated)}
          >
            Mark In Production
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Logistics Carrier / Transport Line *"
          required
          value={carrierName}
          onChange={(e) => setCarrierName(e.target.value)}
          placeholder="Steadfast Freight & Covered Van"
        />
        <Input
          label="Waybill / Tracking Number *"
          required
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="WAY-2026-9910"
        />
        <Input
          label="Vehicle / Truck Reg (Optional)"
          value={vehicleOrWaybill}
          onChange={(e) => setVehicleOrWaybill(e.target.value)}
          placeholder="DHAKA-METRO-U-11-4829"
        />
        <div className="flex flex-wrap gap-2.5 items-end">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-secondary px-4 py-2.5 font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">upload_file</span>
            {challanUrl ? 'Challan Attached ✓' : 'Attach Challan PDF'}
            <input type="file" accept="application/pdf,image/*" onChange={handleChallan} className="hidden" />
          </label>
          <label className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-secondary px-4 py-2.5 font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">photo_camera</span>
            {packagePhotos.length ? `${packagePhotos.length} Photos ✓` : 'Package Photos'}
            <input type="file" multiple accept="image/*" onChange={handlePhotos} className="hidden" />
          </label>
        </div>
        <div className="md:col-span-2 flex justify-end pt-1">
          <Button
            type="submit"
            variant="secondary"
            isLoading={submitting}
            leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">local_shipping</span>}
          >
            Log Dispatch &amp; Upload Challan
          </Button>
        </div>
      </form>
    </section>
  );
}
