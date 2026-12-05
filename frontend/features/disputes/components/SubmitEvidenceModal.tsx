'use client';

import React, { useState } from 'react';

interface SubmitEvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, ipfsCid: string) => Promise<void>;
}

export const SubmitEvidenceModal: React.FC<SubmitEvidenceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [ipfsCid, setIpfsCid] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(title, ipfsCid);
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
      aria-label="Submit Cryptographic Evidence"
    >
      <div className="bg-surface-elevated max-w-md w-full rounded-md p-6 border border-outline flex flex-col gap-5">
        <div className="flex items-center justify-between pb-3 border-b border-outline">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">folder_special</span>
            <h3 className="font-headline text-headline-sm text-on-surface">
              Submit Cryptographic Evidence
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
            <label htmlFor="ev-title" className="font-label text-label-md text-on-surface">
              Evidence Title / Lab Artifact *
            </label>
            <input
              id="ev-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. SGS GSM & Burst Strength Test PDF"
              className="h-11 bg-surface border border-outline px-3.5 rounded-sm text-body-sm text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="ev-cid" className="font-label text-label-md text-on-surface">
              IPFS Content Identifier (CID) *
            </label>
            <input
              id="ev-cid"
              type="text"
              required
              value={ipfsCid}
              onChange={(e) => setIpfsCid(e.target.value)}
              placeholder="bafybeic..."
              className="h-11 bg-surface border border-outline px-3.5 rounded-sm text-body-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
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
              className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Pinning...' : 'Hash & Attach'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
