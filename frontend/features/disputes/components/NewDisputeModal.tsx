'use client';

import React, { useState } from 'react';

interface NewDisputeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { contractAddress: string; claimSummary: string }) => Promise<void>;
}

export const NewDisputeModal: React.FC<NewDisputeModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [contractAddress, setContractAddress] = useState('PO-2026-8812');
  const [claimSummary, setClaimSummary] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({ contractAddress, claimSummary });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface/65"
      role="dialog"
      aria-modal="true"
      aria-label="Initiate Formal Arbitration Case"
    >
      <div className="bg-surface-elevated max-w-md w-full rounded-md p-6 border border-outline flex flex-col gap-5">
        <div className="flex items-center justify-between pb-3 border-b border-outline">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-coral-text text-[20px]" aria-hidden="true">shield</span>
            <h3 className="font-headline text-headline-sm text-on-surface">
              Initiate Formal Arbitration Case
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="disp-contract" className="font-label text-label-md text-on-surface">
              Contract / PO Reference *
            </label>
            <input
              id="disp-contract"
              type="text"
              required
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              className="h-11 bg-surface border border-outline px-3.5 rounded-sm text-body-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="disp-summary" className="font-label text-label-md text-on-surface">
              Dispute Claim Summary &amp; Tolerance Details *
            </label>
            <textarea
              id="disp-summary"
              required
              rows={3}
              value={claimSummary}
              onChange={(e) => setClaimSummary(e.target.value)}
              placeholder="State GSM variance, short-shipped quantity, or spec breach..."
              className="bg-surface border border-outline p-3.5 rounded-sm text-body-sm text-on-surface focus:outline-none focus:border-primary resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-outline font-label text-label-md text-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-full bg-coral text-on-coral font-label text-label-md cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting Case...' : 'Initiate Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
