'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminDepositProofsApi } from '@/lib/api/adminApi';
import { adminApiClient } from '@/lib/api/adminApiClient';
import { CheckCircle2, ExternalLink, RefreshCw, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export function AdminDepositProofsView() {
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const apiOrigin = (adminApiClient.defaults.baseURL || 'http://localhost:5000').replace(/\/+$/, '');
  const { data: proofs = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-deposit-proofs'],
    queryFn: () => adminDepositProofsApi.listPending(),
  });

  const handleDecision = async (proofId: string, approve: boolean) => {
    setBusyId(proofId);
    try {
      if (approve) {
        await adminDepositProofsApi.verify(proofId);
        toast.success('Bank deposit verified and Purchase Order escrow funded');
      } else {
        await adminDepositProofsApi.reject(proofId, reasons[proofId] || undefined);
        toast.success('Deposit slip rejected');
      }
      refetch();
    } catch {
      toast.error('Failed to process deposit proof');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-md border border-outline bg-surface-elevated overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-outline">
        <span className="font-title text-title-md text-on-surface">
          Pending ACH / SWIFT Wire / Cheque Proofs ({proofs.length})
        </span>
        <button onClick={() => refetch()} className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary cursor-pointer">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-secondary text-on-surface-muted border-b border-outline">
            <tr>
              <th className="p-4"><span className="font-label text-label-sm uppercase">PO Number</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Bank &amp; Reference</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Declared / Escrow</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Deposit Slip</span></th>
              <th className="p-4 text-right"><span className="font-label text-label-sm uppercase">Reconciliation Action</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline tabular-figures">
            {isLoading ? (
              <tr><td colSpan={5} className="py-8 text-center font-body text-body-sm text-on-surface-muted">Loading pending bank transfers...</td></tr>
            ) : proofs.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center font-body text-body-sm text-on-surface-muted">All bank deposit proofs are reconciled.</td></tr>
            ) : (
              proofs.map((p) => {
                const slipHref = p.slipUrl.startsWith('http') ? p.slipUrl : `${apiOrigin}${p.slipUrl}`;
                return (
                  <tr key={p.id} className="hover:bg-surface-secondary/50">
                    <td className="p-4 font-title text-title-md text-on-surface">
                      {p.purchaseOrder.poNumber}
                      <span className="block font-body text-body-sm text-on-surface-muted">{new Date(p.createdAt).toLocaleString()}</span>
                    </td>
                    <td className="p-4">
                      <p className="font-title text-title-md text-on-surface">{p.bankName}</p>
                      <p className="font-body text-body-sm text-on-surface-muted">UTR/Ref: {p.transactionRef} · {new Date(p.transferDate).toLocaleDateString()}</p>
                    </td>
                    <td className="p-4 font-title text-title-md text-primary">
                      ${Number(p.amount).toLocaleString()}
                      <span className="block font-body text-body-sm text-on-surface-muted">PO: ${Number(p.purchaseOrder.escrowAmount).toLocaleString()}</span>
                    </td>
                    <td className="p-4">
                      <a href={slipHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline">
                        View Slip <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="text"
                          value={reasons[p.id] || ''}
                          onChange={(e) => setReasons((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          placeholder="Reject reason..."
                          className="h-9 w-40 px-3 rounded-sm bg-surface border border-outline text-body-sm focus:border-primary focus:outline-none"
                        />
                        <button
                          disabled={busyId === p.id}
                          onClick={() => handleDecision(p.id, true)}
                          className="h-9 px-4 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify &amp; Fund
                        </button>
                        <button
                          disabled={busyId === p.id}
                          onClick={() => handleDecision(p.id, false)}
                          className="h-9 px-4 rounded-full bg-surface-elevated border border-outline text-coral-text hover:border-coral font-label text-label-md flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
