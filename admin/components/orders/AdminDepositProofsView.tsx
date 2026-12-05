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
    <div className="rounded-2xl border border-outline-variant bg-white shadow-2xs overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-outline-variant">
        <span className="text-xs font-bold text-on-surface">
          Pending EFT / RTGS / Cheque Proofs ({proofs.length})
        </span>
        <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-container text-on-surface-variant uppercase text-[11px] font-semibold border-b border-outline-variant">
            <tr>
              <th className="py-3 px-4">PO Number</th>
              <th className="py-3 px-4">Bank &amp; Reference</th>
              <th className="py-3 px-4">Declared / PO Escrow</th>
              <th className="py-3 px-4">Deposit Slip</th>
              <th className="py-3 px-4 text-right">Reconciliation Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {isLoading ? (
              <tr><td colSpan={5} className="py-8 text-center text-outline">Loading pending bank transfers...</td></tr>
            ) : proofs.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-outline">All bank deposit proofs are reconciled.</td></tr>
            ) : (
              proofs.map((p) => {
                const slipHref = p.slipFileUrl.startsWith('http') ? p.slipFileUrl : `${apiOrigin}${p.slipFileUrl}`;
                return (
                  <tr key={p.id} className="hover:bg-surface-container-low">
                    <td className="py-3.5 px-4 font-bold text-on-surface">
                      {p.purchaseOrder.poNumber}
                      <span className="block text-[10px] font-normal text-outline">{new Date(p.createdAt).toLocaleString()}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-on-surface">{p.bankName} {p.branchName ? `· ${p.branchName}` : ''}</p>
                      <p className="text-[11px] text-on-surface-variant">UTR/Ref: {p.referenceNumber}</p>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-primary">
                      ৳{Number(p.amount).toLocaleString()}
                      <span className="block text-[10px] font-normal text-on-surface-variant">PO: ৳{Number(p.purchaseOrder.escrowAmount).toLocaleString()}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <a href={slipHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary font-semibold hover:underline">
                        View Slip <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <input
                          type="text"
                          value={reasons[p.id] || ''}
                          onChange={(e) => setReasons((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          placeholder="Reject reason..."
                          className="h-8 w-36 px-2 rounded-lg border border-outline-variant text-xs"
                        />
                        <button
                          disabled={busyId === p.id}
                          onClick={() => handleDecision(p.id, true)}
                          className="h-8 px-3 rounded-lg bg-primary text-white font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify &amp; Fund
                        </button>
                        <button
                          disabled={busyId === p.id}
                          onClick={() => handleDecision(p.id, false)}
                          className="h-8 px-3 rounded-lg bg-error-container text-error border border-error/20 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
