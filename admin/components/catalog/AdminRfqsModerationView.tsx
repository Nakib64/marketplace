'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminCatalogModApi } from '@/lib/api/adminApi';
import { Flag, RefreshCw, ShieldAlert } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function AdminRfqsModerationView() {
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-rfqs-mod', flaggedOnly],
    queryFn: () => adminCatalogModApi.listRfqs(flaggedOnly),
  });

  const rfqs = data?.rfqs || [];
  const flaggedQuotes = data?.flaggedQuotes || [];

  const toggleFlag = async (id: string, isFlagged: boolean) => {
    setBusyId(id);
    try {
      await adminCatalogModApi.flagRfq(id, isFlagged, isFlagged ? 'Flagged by admin compliance check' : undefined);
      toast.success(isFlagged ? 'RFQ flagged' : 'RFQ flag cleared');
      refetch();
    } catch {
      toast.error('Failed to update RFQ flag');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-outline-variant bg-white shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-outline-variant">
          <div className="flex items-center gap-2">
            {[
              { label: 'All RFQs', val: false },
              { label: 'Flagged Only', val: true },
            ].map((t) => (
              <button
                key={t.label}
                onClick={() => setFlaggedOnly(t.val)}
                className={cn('px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer', flaggedOnly === t.val ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant')}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container text-on-surface-variant uppercase text-[11px] font-semibold border-b border-outline-variant">
              <tr>
                <th className="py-3 px-4">RFQ # &amp; Title</th>
                <th className="py-3 px-4">Buyer Organization</th>
                <th className="py-3 px-4">Items / Quotes</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60">
              {isLoading ? (
                <tr><td colSpan={5} className="py-8 text-center text-outline">Loading B2B RFQs...</td></tr>
              ) : rfqs.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-outline">No matching RFQs found.</td></tr>
              ) : (
                rfqs.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-container-low">
                    <td className="py-3 px-4">
                      <p className="font-bold text-on-surface">{r.title}</p>
                      <span className="text-[10px] text-outline">{r.rfqNumber}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {r.buyerOrg.tradeName || r.buyerOrg.legalName}
                      <span className="block text-[10px] text-on-surface-variant">{r.buyerOrg.kybStatus}</span>
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">
                      {r._count?.lineItems ?? 0} lines · {r._count?.quotes ?? 0} quotes
                    </td>
                    <td className="py-3 px-4 font-bold">
                      <span className={r.isFlagged ? 'text-error' : 'text-emerald-700'}>{r.isFlagged ? 'FLAGGED' : r.status}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        disabled={busyId === r.id}
                        onClick={() => toggleFlag(r.id, !r.isFlagged)}
                        className={cn(
                          'px-3 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer',
                          r.isFlagged ? 'bg-surface-container text-on-surface' : 'bg-error-container text-error border border-error/20',
                        )}
                      >
                        <Flag className="h-3 w-3" /> {r.isFlagged ? 'Clear Flag' : 'Flag RFQ'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {flaggedQuotes.length > 0 && (
        <div className="rounded-2xl border border-error/30 bg-white p-4 space-y-2">
          <h3 className="text-xs font-bold text-error flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4" /> Auto-Flagged Supplier Quotes ({flaggedQuotes.length})
          </h3>
          {flaggedQuotes.map((q) => (
            <div key={q.id} className="flex items-center justify-between text-xs border-t border-outline-variant/50 pt-2">
              <span>{q.quoteNumber} · {q.supplierOrg.tradeName || q.supplierOrg.legalName} on {q.rfq.rfqNumber}</span>
              <span className="font-bold text-primary">৳{Number(q.totalAmount).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
