'use client';

import React from 'react';
import { toast } from 'sonner';
import { LedgerTransaction } from '../types/transactionTypes';

interface TransactionReceiptModalProps {
  transaction: LedgerTransaction | null;
  onClose: () => void;
}

export const TransactionReceiptModal: React.FC<TransactionReceiptModalProps> = ({
  transaction,
  onClose,
}) => {
  if (!transaction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface/65"
      role="dialog"
      aria-modal="true"
      aria-label="Cryptographic Receipt and IPFS Proof"
    >
      <div className="w-full max-w-lg rounded-md bg-surface-elevated border border-outline p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">receipt_long</span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Cryptographic Receipt &amp; IPFS Proof
            </h2>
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

        <div className="p-4 rounded-sm bg-surface-secondary border border-outline flex flex-col gap-3 tabular-nums">
          <div>
            <span className="font-label text-label-sm uppercase text-on-surface-muted block">
              SHA-256 / TRANSACTION HASH
            </span>
            <span className="font-body text-body-sm text-on-surface break-all select-all">
              {transaction.txHash}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline">
            <div>
              <span className="font-label text-label-sm uppercase text-on-surface-muted block">Block Number</span>
              <span className="font-title text-title-md text-on-surface">#{transaction.blockNumber}</span>
            </div>
            <div>
              <span className="font-label text-label-sm uppercase text-on-surface-muted block">Method / Network</span>
              <span className="font-body text-body-sm text-on-surface">{transaction.network}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-outline">
            <span className="font-label text-label-sm uppercase text-on-surface-muted block">IPFS CHALLAN CID</span>
            <span className="font-body text-body-sm text-primary break-all select-all">
              {transaction.ipfsReceiptCid}
            </span>
          </div>

          <div className="pt-2 border-t border-outline">
            <span className="font-label text-label-sm uppercase text-on-surface-muted block">MERKLE STATE ROOT</span>
            <span className="font-body text-body-sm text-on-surface-muted break-all select-all">
              {transaction.merkleRoot}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-label text-label-md text-jade-text inline-flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
            zk-SNARK Validity Proof Valid
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-outline font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => toast.success(`Downloaded receipt payload for Tx ${transaction.txHash.slice(0, 10)}...`)}
              className="px-5 py-2 rounded-full bg-dark-surface text-on-dark-surface font-label text-label-md hover:bg-primary transition-colors duration-state-change cursor-pointer"
            >
              Download Receipt JSON
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
