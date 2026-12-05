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
      <div className="rounded-md border border-outline bg-surface-elevated overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-outline">
          <div className="flex items-center gap-2">
            {[
              { label: 'All RFQs', val: false },
              { label: 'Flagged Only', val: true },
            ].map((t) => (
              <button
                key={t.label}
                onClick={() => setFlaggedOnly(t.val)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full font-label text-label-md cursor-pointer transition-colors',
                  flaggedOnly === t.val
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'bg-surface-secondary text-on-surface-muted border border-outline',
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button onClick={() => refetch()} className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary cursor-pointer">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-secondary text-on-surface-muted border-b border-outline">
              <tr>
                <th className="p-4"><span className="font-label text-label-sm uppercase">RFQ # &amp; Title</span></th>
                <th className="p-4"><span className="font-label text-label-sm uppercase">Buyer Organization</span></th>
                <th className="p-4"><span className="font-label text-label-sm uppercase">Items / Quotes</span></th>
                <th className="p-4"><span className="font-label text-label-sm uppercase">Status</span></th>
                <th className="p-4 text-right"><span className="font-label text-label-sm uppercase">Moderation</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline tabular-figures">
              {isLoading ? (
                <tr><td colSpan={5} className="py-8 text-center font-body text-body-sm text-on-surface-muted">Loading B2B RFQs...</td></tr>
              ) : rfqs.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center font-body text-body-sm text-on-surface-muted">No matching RFQs found.</td></tr>
              ) : (
                rfqs.map((r) => (
                  <tr key={r.id} className="hover:bg-surface-secondary/50">
                    <td className="p-4">
                      <p className="font-title text-title-md text-on-surface">{r.title}</p>
                      <span className="font-body text-body-sm text-on-surface-muted">{r.rfqNumber}</span>
                    </td>
                    <td className="p-4 font-title text-title-md text-on-surface">
                      {r.buyerOrg.tradeName || r.buyerOrg.legalName}
                      <span className="block font-body text-body-sm text-on-surface-muted">{r.buyerOrg.kybStatus}</span>
                    </td>
                    <td className="p-4 font-body text-body-sm text-on-surface-muted">
                      {r._count?.lineItems ?? 0} lines · {r._count?.quotes ?? 0} quotes
                    </td>
                    <td className="p-4 font-label text-label-md">
                      <span className={cn('px-2.5 py-0.5 rounded-full', r.isFlagged ? 'bg-coral-tint text-coral-text' : 'bg-jade-tint text-jade-text')}>
                        {r.isFlagged ? 'FLAGGED' : r.status}
                      </span>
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
              <span className="font-bold text-primary">${Number(q.totalAmount).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
