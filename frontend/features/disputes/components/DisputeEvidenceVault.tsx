'use client';

import React from 'react';
import { toast } from 'sonner';
import { DisputeEvidenceItem } from '../types/disputesTypes';

interface DisputeEvidenceVaultProps {
  evidences: DisputeEvidenceItem[];
  onSubmitEvidence: () => void;
}

export const DisputeEvidenceVault: React.FC<DisputeEvidenceVaultProps> = ({
  evidences,
  onSubmitEvidence,
}) => {
  return (
    <div className="bg-surface-elevated rounded-md p-6 border border-outline flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-outline">
        <div>
          <h3 className="font-headline text-headline-sm text-on-surface">Cryptographic Evidence Vault</h3>
          <p className="font-body text-body-sm text-on-surface-muted">
            Immutable lab PDFs, challans, and QC logs anchored to Merkle proof tree
          </p>
        </div>

        <button
          type="button"
          onClick={onSubmitEvidence}
          className="px-4 py-2 rounded-full bg-dark-surface text-on-dark-surface hover:bg-primary font-label text-label-md transition-colors duration-state-change shrink-0 w-fit cursor-pointer"
        >
          Submit Cryptographic Evidence
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {evidences.map((ev) => (
          <div
            key={ev.id}
            className="bg-surface-secondary rounded-sm p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border border-outline"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-9 h-9 rounded-sm bg-surface-elevated border border-outline flex items-center justify-center shrink-0 text-primary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">description</span>
              </div>
              <div className="flex flex-col min-w-0 gap-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-title text-title-md text-on-surface truncate">{ev.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-elevated border border-outline font-label text-label-sm text-primary">
                    Evidence #{ev.evidenceNumber}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-on-surface-muted font-body text-body-sm flex-wrap tabular-nums">
                  <span>CID: <strong className="text-on-surface">{ev.ipfsCid}</strong></span>
                  <span>·</span>
                  <span>By: {ev.pinnedBy}</span>
                  <span>·</span>
                  <span className="text-jade-text">{ev.verifiedHash}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toast.info(`Viewing evidence: ${ev.title}`)}
                className="px-3.5 py-1.5 rounded-full bg-surface-elevated border border-outline text-on-surface hover:border-outline-strong font-label text-label-md cursor-pointer"
              >
                Inspect
              </button>
              <button
                type="button"
                onClick={() => toast.info(`IPFS CID ${ev.ipfsCid} copied.`)}
                className="w-8 h-8 rounded-full bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface flex items-center justify-center cursor-pointer"
                title="Copy IPFS CID"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">content_copy</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
