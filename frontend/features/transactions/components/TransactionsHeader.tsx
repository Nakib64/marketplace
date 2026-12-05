'use client';

import React from 'react';
import Link from 'next/link';

interface TransactionsHeaderProps {
  onExportIrs: () => void;
  onExportQuickbooks: () => void;
  onVerifyMerkle: () => void;
}

export const TransactionsHeader: React.FC<TransactionsHeaderProps> = ({
  onExportIrs,
  onExportQuickbooks,
}) => {
  return (
    <div className="flex flex-col gap-4 pb-6 border-b border-outline">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap font-label text-label-md text-on-surface-muted">
        <Link href="/dashboard/rfqs" className="hover:text-on-surface transition-colors">Workspace</Link>
        <span>/</span>
        <Link href="/dashboard/wallet" className="hover:text-on-surface transition-colors">Treasury</Link>
        <span>/</span>
        <span className="text-on-surface">Cryptographic Ledger</span>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <p className="font-label text-label-sm uppercase text-coral-text">IMMUTABLE FINANCIAL AUDIT</p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Cryptographic Transaction Ledger
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onExportIrs}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-elevated border border-outline font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">receipt_long</span>
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onExportQuickbooks}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-elevated border border-outline font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">download</span>
            <span>Download Receipts</span>
          </button>
        </div>
      </div>
    </div>
  );
};
