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
  VERIFIED: 'bg-jade-tint text-jade-text',
  PENDING_REVIEW: 'bg-saffron-tint text-saffron-text',
  REJECTED: 'bg-coral-tint text-coral-text',
  UNVERIFIED: 'bg-surface-secondary text-on-surface-muted',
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
    <div className="rounded-md border border-outline bg-surface-elevated p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-outline pb-4">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-sm bg-surface-secondary border border-outline text-primary flex items-center justify-center shrink-0">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-title text-title-lg text-on-surface">{org.tradeName || org.legalName}</h3>
              <span className={cn('px-2.5 py-0.5 font-label text-label-md rounded-full', STATUS_STYLE[org.kybStatus] || STATUS_STYLE.UNVERIFIED)}>
                {org.kybStatus}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted mt-0.5 tabular-figures">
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
            className="h-9 px-3 rounded-sm border border-outline text-body-sm bg-surface focus:outline-none focus:border-primary"
          />
          <button
            disabled={busy}
            onClick={() => runAction(() => adminKybApi.verifyOrganization(org.id, true), 'Organization KYB verified')}
            className="h-9 px-4 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> Approve KYB
          </button>
          <button
            disabled={busy}
            onClick={() => runAction(() => adminKybApi.verifyOrganization(org.id, false, reason || undefined), 'Organization KYB rejected')}
            className="h-9 px-4 rounded-full bg-surface-elevated border border-outline text-coral-text hover:border-coral font-label text-label-md flex items-center gap-1 cursor-pointer disabled:opacity-50"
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
