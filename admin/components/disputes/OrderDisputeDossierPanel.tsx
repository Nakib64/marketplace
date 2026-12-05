'use client';

import React, { useState } from 'react';
import { adminPoDisputesApi } from '@/lib/api/adminApi';
import type { AdminPoDisputeDossier } from '@/lib/api/adminB2bTypes';
import { adminApiClient } from '@/lib/api/adminApiClient';
import { ExternalLink, PackageCheck, Scale, Truck } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  dossier: AdminPoDisputeDossier;
  onResolved: () => void;
  onClose: () => void;
}

export function OrderDisputeDossierPanel({ dossier, onResolved, onClose }: Props) {
  const [supplierPercent, setSupplierPercent] = useState(50);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  const apiOrigin = (adminApiClient.defaults.baseURL || 'http://localhost:5000').replace(/\/+$/, '');
  const resolveUrl = (url: string) => (url.startsWith('http') ? url : `${apiOrigin}${url}`);

  const arbitrate = async (resolution: 'REFUND' | 'RELEASE' | 'SPLIT') => {
    setBusy(true);
    try {
      await adminPoDisputesApi.resolve(dossier.id, {
        resolution,
        supplierPercent: resolution === 'SPLIT' ? supplierPercent : undefined,
        adminNotes: notes || undefined,
      });
      toast.success(`PO dispute resolved (${resolution})`);
      onResolved();
    } catch {
      toast.error('Failed to arbitrate Purchase Order dispute');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-primary/30 bg-white p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/60 pb-3">
        <div>
          <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
            <Scale className="h-4 w-4 text-primary" /> PO Evidence Dossier: {dossier.poNumber}
          </h3>
          <p className="text-xs text-on-surface-variant">
            Buyer: {dossier.buyerOrg.tradeName || dossier.buyerOrg.legalName} vs Supplier: {dossier.supplierOrg.tradeName || dossier.supplierOrg.legalName} · Remaining Escrow: ৳{(Number(dossier.escrowAmount) - Number(dossier.releasedAmount)).toLocaleString()}
          </p>
        </div>
        <button onClick={onClose} className="text-xs font-semibold text-on-surface-variant hover:text-on-surface cursor-pointer">
          Close Dossier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3 space-y-2">
          <p className="font-bold text-on-surface flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-primary" /> Dispatch Challans ({dossier.shipments?.length || 0})
          </p>
          {(dossier.shipments || []).length === 0 ? (
            <p className="text-outline italic">No shipments dispatched.</p>
          ) : (
            dossier.shipments!.map((s) => (
              <div key={s.id} className="border-t border-outline-variant/40 pt-1.5 space-y-1">
                <p className="font-semibold">{s.carrierName} · Tracking: {s.trackingNumber || 'N/A'} · Challan: {s.challanNumber || 'N/A'}</p>
                {s.challanFileUrl && (
                  <a href={resolveUrl(s.challanFileUrl)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline font-semibold">
                    Challan File <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low p-3 space-y-2">
          <p className="font-bold text-on-surface flex items-center gap-1.5">
            <PackageCheck className="h-3.5 w-3.5 text-primary" /> Buyer GRN Inspections ({dossier.grns?.length || 0})
          </p>
          {(dossier.grns || []).length === 0 ? (
            <p className="text-outline italic">No GRN inspections submitted.</p>
          ) : (
            dossier.grns!.map((g) => (
              <div key={g.id} className="border-t border-outline-variant/40 pt-1.5 space-y-1">
                <p className="font-semibold">{g.status} · Accepted: {g.acceptedQty} · Rejected: {g.rejectedQty}</p>
                {g.inspectionNotes && <p className="text-on-surface-variant">{g.inspectionNotes}</p>}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/60 pt-3">
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Arbitration verdict summary..."
          className="h-8 flex-1 min-w-48 px-3 rounded-lg border border-outline-variant text-xs"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-semibold flex items-center gap-1">
            Supplier %:
            <input
              type="number"
              min={1}
              max={99}
              value={supplierPercent}
              onChange={(e) => setSupplierPercent(Number(e.target.value))}
              className="h-8 w-16 px-2 rounded-lg border border-outline-variant text-xs"
            />
          </label>
          <button disabled={busy} onClick={() => arbitrate('REFUND')} className="h-8 px-3 rounded-lg bg-error-container text-error border border-error/20 text-xs font-bold cursor-pointer">
            100% Refund Buyer
          </button>
          <button disabled={busy} onClick={() => arbitrate('SPLIT')} className="h-8 px-3 rounded-lg bg-amber-500 text-white text-xs font-bold cursor-pointer">
            Split ({supplierPercent}% Supplier)
          </button>
          <button disabled={busy} onClick={() => arbitrate('RELEASE')} className="h-8 px-3 rounded-lg bg-primary text-white text-xs font-bold cursor-pointer">
            100% Release Supplier
          </button>
        </div>
      </div>
    </div>
  );
}
