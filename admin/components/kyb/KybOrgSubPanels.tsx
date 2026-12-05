'use client';

import React from 'react';
import type { AdminBankAccount, AdminKybDocument } from '@/lib/api/adminB2bTypes';
import { Eye, Landmark, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubPanelsProps {
  documents: AdminKybDocument[];
  bankAccounts: AdminBankAccount[];
  rejectionReason?: string | null;
  busy: boolean;
  onPreviewDoc: (docId: string) => void;
  onVerifyDoc: (docId: string) => void;
  onToggleBank: (bankId: string, nextVerified: boolean) => void;
}

export function KybOrgSubPanels({
  documents,
  bankAccounts,
  rejectionReason,
  busy,
  onPreviewDoc,
  onVerifyDoc,
  onToggleBank,
}: SubPanelsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
      <div className="space-y-2">
        <p className="font-bold text-on-surface-variant uppercase text-[10px] tracking-wider">
          Compliance Documents ({documents.length})
        </p>
        {documents.length === 0 ? (
          <p className="text-outline italic">No KYB filings uploaded yet.</p>
        ) : (
          documents.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant/60 px-3 py-2 bg-surface-container-low">
              <div className="min-w-0">
                <p className="font-semibold text-on-surface truncate">{doc.type} · {doc.documentNumber || doc.fileName}</p>
                <span className="text-[10px] text-on-surface-variant">Status: {doc.status}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => onPreviewDoc(doc.id)} className="px-2 py-1 rounded-md border border-outline-variant bg-white hover:border-primary text-[11px] font-semibold flex items-center gap-1 cursor-pointer">
                  <Eye className="h-3 w-3" /> View
                </button>
                {doc.status !== 'VERIFIED' && (
                  <button disabled={busy} onClick={() => onVerifyDoc(doc.id)} className="px-2 py-1 rounded-md bg-emerald-600 text-white text-[11px] font-bold cursor-pointer">
                    Pass
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="space-y-2">
        <p className="font-bold text-on-surface-variant uppercase text-[10px] tracking-wider flex items-center gap-1">
          <Landmark className="h-3 w-3" /> Corporate Bank Accounts ({bankAccounts.length})
        </p>
        {bankAccounts.length === 0 ? (
          <p className="text-outline italic">No corporate settlement bank linked.</p>
        ) : (
          bankAccounts.map((bank) => (
            <div key={bank.id} className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant/60 px-3 py-2 bg-surface-container-low">
              <div className="min-w-0">
                <p className="font-semibold text-on-surface truncate">{bank.bankName} — {bank.accountNumber}</p>
                <p className="text-[10px] text-on-surface-variant truncate">{bank.accountTitle} · {bank.branchName} · Routing {bank.routingNumber}</p>
              </div>
              <button
                disabled={busy}
                onClick={() => onToggleBank(bank.id, !bank.isVerified)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer shrink-0',
                  bank.isVerified ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-500 text-white',
                )}
              >
                {bank.isVerified ? 'Verified' : 'Verify Bank'}
              </button>
            </div>
          ))
        )}
        {rejectionReason && (
          <p className="text-[11px] text-error flex items-center gap-1 pt-1">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" /> Last note: {rejectionReason}
          </p>
        )}
      </div>
    </div>
  );
}
