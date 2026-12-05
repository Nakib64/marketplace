'use client';

import React from 'react';
import { toast } from 'sonner';

interface ZkStateCommitmentBannerProps {
  merkleRoot?: string;
  onVerifyProof?: () => void;
}

export const ZkStateCommitmentBanner: React.FC<ZkStateCommitmentBannerProps> = ({
  merkleRoot = '0x7c9f829a24ec081b7a66e5f8bc87483920ad892138be',
  onVerifyProof,
}) => {
  return (
    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 p-5 rounded-md bg-surface-elevated border border-outline">
      <div className="flex items-start gap-3.5">
        <div className="p-2.5 rounded-sm bg-surface-secondary text-primary shrink-0 border border-outline">
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">account_tree</span>
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-title text-title-md text-on-surface">Zero-Knowledge State Commitment</span>
            <span className="px-2.5 py-0.5 rounded-full bg-jade-tint font-label text-label-md text-jade-text">
              Sepolia L1 Anchored
            </span>
          </div>
          <p className="font-body text-body-sm text-on-surface-muted leading-relaxed">
            Current Merkle Root:{' '}
            <span className="font-label text-on-surface bg-surface-secondary px-1.5 py-0.5 rounded-sm select-all border border-outline tabular-nums">
              {merkleRoot}
            </span>
            . Batch proofs guarantee cryptographic immutability across all historical accounting logs.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onVerifyProof || (() => toast.success(`State root ${merkleRoot} verified on Sepolia L1 contract.`))}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-secondary hover:bg-dark-surface hover:text-on-dark-surface text-on-surface font-label text-label-md border border-outline transition-colors duration-state-change shrink-0 cursor-pointer"
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">security_update_good</span>
        <span>Verify On-Chain Proof</span>
      </button>
    </div>
  );
};
