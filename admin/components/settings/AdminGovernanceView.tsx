'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminGovernanceApi } from '@/lib/api/adminPhase7Api';
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export function AdminGovernanceView() {
  const [chainResult, setChainResult] = useState<{ valid: boolean; checkedCount: number; latestHash?: string; brokenLogId?: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const reqsQ = useQuery({ queryKey: ['admin-gov-requests'], queryFn: () => adminGovernanceApi.listRequests() });
  const radarQ = useQuery({ queryKey: ['admin-gov-radar'], queryFn: adminGovernanceApi.getCollusionRadar });

  const runVerifyChain = async () => {
    try {
      const res = await adminGovernanceApi.verifyAuditChain();
      setChainResult(res);
      if (res.valid) toast.success(`Audit chain verified (${res.checkedCount} sealed entries)`);
      else toast.error(`Tampering detected at log ${res.brokenLogId}`);
    } catch {
      toast.error('Audit chain verification failed');
    }
  };

  const resolve = async (id: string, approve: boolean) => {
    setBusyId(id);
    try {
      if (approve) await adminGovernanceApi.approveRequest(id);
      else await adminGovernanceApi.rejectRequest(id, 'Rejected by checker admin');
      toast.success(approve ? 'Governance request approved' : 'Governance request rejected');
      reqsQ.refetch();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || '4-eyes verification rejected self-approval');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-outline-variant bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" /> SHA-256 Audit Log Chain Verification
            </h3>
            <button onClick={runVerifyChain} className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold cursor-pointer">
              Verify Integrity
            </button>
          </div>
          {chainResult && (
            <p className={`text-xs font-semibold ${chainResult.valid ? 'text-emerald-700' : 'text-error'}`}>
              {chainResult.valid ? `Valid (${chainResult.checkedCount} entries) · Tip ${chainResult.latestHash?.slice(0, 14)}...` : `Broken at ${chainResult.brokenLogId}`}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-outline-variant bg-white p-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" /> Collusion &amp; SLA Radar
            </h3>
            <button onClick={() => radarQ.refetch()} className="text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer flex items-center gap-1">
              <RefreshCw className="h-3.5 w-3.5" /> Scan
            </button>
          </div>
          <p className="text-xs text-on-surface-variant">
            Collusion flags: <strong>{radarQ.data?.collusionAlerts.length ?? 0}</strong> · Overdue Dispatched POs (&gt;14d): <strong>{radarQ.data?.overdueDispatchedCount ?? 0}</strong>
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-outline-variant bg-white shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-outline-variant">
          <span className="text-xs font-bold text-on-surface">4-Eyes Maker-Checker Queue ({reqsQ.data?.length || 0})</span>
          <button onClick={() => reqsQ.refetch()} className="flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-container text-on-surface-variant uppercase text-[11px] font-semibold border-b border-outline-variant">
            <tr>
              <th className="py-2.5 px-4">Action &amp; Target</th>
              <th className="py-2.5 px-4">Maker Admin</th>
              <th className="py-2.5 px-4">Amount</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-right">Checker Sign-Off</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {(reqsQ.data || []).length === 0 ? (
              <tr><td colSpan={5} className="py-6 text-center text-outline">No Maker-Checker approvals queued.</td></tr>
            ) : (
              (reqsQ.data || []).map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-4 font-bold">{r.actionType} <span className="block text-[10px] font-normal text-outline">{r.targetType}: {r.targetId}</span></td>
                  <td className="py-3 px-4">{r.makerAdmin.email}</td>
                  <td className="py-3 px-4 font-bold text-primary">{r.amount ? `৳${Number(r.amount).toLocaleString()}` : '—'}</td>
                  <td className="py-3 px-4 font-bold">{r.status}</td>
                  <td className="py-3 px-4 text-right">
                    {r.status === 'PENDING' ? (
                      <div className="inline-flex gap-2">
                        <button disabled={busyId === r.id} onClick={() => resolve(r.id, true)} className="px-2.5 py-1 rounded-lg bg-primary text-white font-bold inline-flex items-center gap-1 cursor-pointer">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button disabled={busyId === r.id} onClick={() => resolve(r.id, false)} className="px-2.5 py-1 rounded-lg bg-error-container text-error font-bold inline-flex items-center gap-1 cursor-pointer">
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-outline">{r.checkerAdmin?.email || 'Resolved'}</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
