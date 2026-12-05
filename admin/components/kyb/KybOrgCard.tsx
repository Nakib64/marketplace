'use client';

import React, { useState } from 'react';
import { adminKybApi } from '@/lib/api/adminApi';
import type { AdminKybOrganization } from '@/lib/api/adminB2bTypes';
import { KybOrgSubPanels } from './KybOrgSubPanels';
import { Building2, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface KybOrgCardProps {
  org: AdminKybOrganization;
  onUpdated: () => void;
}

const STATUS_STYLE: Record<string, string> = {
  VERIFIED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PENDING_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  UNVERIFIED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function KybOrgCard({ org, onUpdated }: KybOrgCardProps) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const previewDoc = async (docId: string) => {
    try {
      const blob = await adminKybApi.fetchDocumentBlob(docId);
      window.open(URL.createObjectURL(blob), '_blank', 'noopener,noreferrer');
    } catch {
      toast.error('Failed to decrypt/open KYB document preview.');
    }
  };

  const runAction = async (fn: () => Promise<unknown>, okMsg: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(okMsg);
      onUpdated();
    } catch {
      toast.error('KYB compliance update failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline-variant/60 pb-3">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-on-surface">{org.tradeName || org.legalName}</h3>
              <span className={cn('px-2 py-0.5 text-[10px] font-bold rounded-full border', STATUS_STYLE[org.kybStatus] || STATUS_STYLE.UNVERIFIED)}>
                {org.kybStatus}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Legal: {org.legalName} · BIN/VAT: {org.binVatNumber || 'N/A'} · Trade License: {org.tradeLicenseNo || 'N/A'} · {org.city || 'BD'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Rejection note (optional)..."
            className="h-8 px-2.5 rounded-lg border border-outline-variant text-xs bg-surface-container-low focus:outline-none focus:border-primary"
          />
          <button
            disabled={busy}
            onClick={() => runAction(() => adminKybApi.verifyOrganization(org.id, true), 'Organization KYB verified')}
            className="h-8 px-3 rounded-lg bg-primary text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Verify Org
          </button>
          <button
            disabled={busy}
            onClick={() => runAction(() => adminKybApi.verifyOrganization(org.id, false, reason || undefined), 'Organization KYB rejected')}
            className="h-8 px-3 rounded-lg bg-error-container text-error border border-error/20 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <XCircle className="h-3.5 w-3.5" /> Reject
          </button>
        </div>
      </div>

      <KybOrgSubPanels
        documents={org.kybDocuments}
        bankAccounts={org.bankAccounts}
        rejectionReason={org.kybRejectionReason}
        busy={busy}
        onPreviewDoc={previewDoc}
        onVerifyDoc={(docId) => runAction(() => adminKybApi.verifyDocument(docId, true), 'Document verified')}
        onToggleBank={(bankId, next) =>
          runAction(() => adminKybApi.verifyBankAccount(bankId, next), next ? 'Bank account verified' : 'Bank account unverified')
        }
      />
    </div>
  );
}
