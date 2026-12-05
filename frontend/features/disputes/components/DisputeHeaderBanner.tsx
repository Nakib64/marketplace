'use client';

import React from 'react';
import Link from 'next/link';

interface DisputeHeaderBannerProps {
  onInitiateDispute: () => void;
}

export const DisputeHeaderBanner: React.FC<DisputeHeaderBannerProps> = ({ onInitiateDispute }) => {
  return (
    <div className="flex flex-col gap-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap font-label text-label-md text-on-surface-muted">
        <Link href="/dashboard/rfqs" className="hover:text-on-surface transition-colors">Workspace</Link>
        <span>/</span>
        <span>Governance</span>
        <span>/</span>
        <span className="text-on-surface flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-coral" />
          Arbitration &amp; Dispute Center
        </span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-outline">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm uppercase text-coral-text">ESCROW RESOLUTION COURT</p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Arbitration &amp; Dispute Center
          </h1>
        </div>

        <button
          type="button"
          onClick={onInitiateDispute}
          className="px-6 py-3 rounded-full bg-coral text-on-coral font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change shrink-0 w-fit cursor-pointer"
        >
          Initiate Formal Arbitration Case
        </button>
      </div>
    </div>
  );
};
