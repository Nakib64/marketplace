'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminPoDisputesApi } from '@/lib/api/adminApi';
import type { AdminPoDisputeDossier } from '@/lib/api/adminB2bTypes';
import { OrderDisputeDossierPanel } from './OrderDisputeDossierPanel';
import { Eye, Package, RefreshCw } from 'lucide-react';

export function OrderDisputesSection() {
  const [selectedDossier, setSelectedDossier] = useState<AdminPoDisputeDossier | null>(null);

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-po-disputes'],
    queryFn: adminPoDisputesApi.getDisputedOrders,
  });

  const openDossier = async (poId: string) => {
    const dossier = await adminPoDisputesApi.getDossier(poId);
    setSelectedDossier(dossier);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-outline bg-surface-elevated overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-outline">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            <h2 className="font-headline text-headline-sm text-on-surface">B2B Purchase Order Escrow Disputes ({orders.length})</h2>
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-secondary text-on-surface-muted border-b border-outline">
              <tr>
                <th className="p-4"><span className="font-label text-label-sm uppercase">PO Number</span></th>
                <th className="p-4"><span className="font-label text-label-sm uppercase">Buyer vs Supplier</span></th>
                <th className="p-4"><span className="font-label text-label-sm uppercase">Escrow / Released</span></th>
                <th className="p-4"><span className="font-label text-label-sm uppercase">Evidence</span></th>
                <th className="p-4 text-right"><span className="font-label text-label-sm uppercase">Arbitrate</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline tabular-figures">
              {isLoading ? (
                <tr><td colSpan={5} className="py-6 text-center font-body text-body-sm text-on-surface-muted">Loading Purchase Order disputes...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={5} className="py-6 text-center font-body text-body-sm text-on-surface-muted">Zero active Purchase Order disputes.</td></tr>
              ) : (
                orders.map((po) => (
                  <tr key={po.id} className="hover:bg-surface-secondary/50">
                    <td className="p-4 font-title text-title-md text-on-surface">{po.poNumber}</td>
                    <td className="p-4 font-body text-body-sm text-on-surface">
                      {po.buyerOrg.tradeName || po.buyerOrg.legalName} → {po.supplierOrg.tradeName || po.supplierOrg.legalName}
                    </td>
                    <td className="p-4 font-title text-title-md text-primary">
                      ${Number(po.escrowAmount).toLocaleString()} (Released: ${Number(po.releasedAmount).toLocaleString()})
                    </td>
                    <td className="p-4 font-body text-body-sm text-on-surface-muted">
                      {po._count?.shipments ?? 0} Challans · {po._count?.grns ?? 0} GRNs
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => openDossier(po.id)}
                        className="px-4 py-1.5 rounded-full bg-coral text-on-coral font-label text-label-md inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" /> Inspect PO
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedDossier && (
        <OrderDisputeDossierPanel
          dossier={selectedDossier}
          onClose={() => setSelectedDossier(null)}
          onResolved={() => {
            setSelectedDossier(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
