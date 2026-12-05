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
      <div className="rounded-2xl border border-outline-variant bg-white shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-on-surface">B2B Purchase Order Escrow Disputes ({orders.length})</h2>
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container text-on-surface-variant uppercase text-[11px] font-semibold border-b border-outline-variant">
              <tr>
                <th className="py-3 px-4">PO Number</th>
                <th className="py-3 px-4">Buyer vs Supplier</th>
                <th className="py-3 px-4">Escrow / Released</th>
                <th className="py-3 px-4">Evidence</th>
                <th className="py-3 px-4 text-right">Arbitrate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {isLoading ? (
                <tr><td colSpan={5} className="py-6 text-center text-outline">Loading Purchase Order disputes...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={5} className="py-6 text-center text-outline">Zero active Purchase Order disputes.</td></tr>
              ) : (
                orders.map((po) => (
                  <tr key={po.id} className="hover:bg-surface-container-low">
                    <td className="py-3 px-4 font-bold text-on-surface">{po.poNumber}</td>
                    <td className="py-3 px-4">
                      {po.buyerOrg.tradeName || po.buyerOrg.legalName} → {po.supplierOrg.tradeName || po.supplierOrg.legalName}
                    </td>
                    <td className="py-3 px-4 font-bold text-primary">
                      ৳{Number(po.escrowAmount).toLocaleString()} (Released: ৳{Number(po.releasedAmount).toLocaleString()})
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">
                      {po._count?.shipments ?? 0} Challans · {po._count?.grns ?? 0} GRNs
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openDossier(po.id)}
                        className="px-3 py-1 rounded-lg bg-primary text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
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
