'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';

interface SealedBidVaultCardProps {
  rfqNumber: string;
  bidDeadline: string;
  totalQuotesSubmitted: number;
  onUnsealEarly: () => void;
}

export function SealedBidVaultCard({
  rfqNumber,
  bidDeadline,
  totalQuotesSubmitted,
  onUnsealEarly,
}: SealedBidVaultCardProps) {
  return (
    <div className="max-w-3xl mx-auto my-12 rounded-md bg-dark-surface text-on-dark-surface border border-dark-outline p-10 text-center flex flex-col items-center gap-5">
      <div className="w-12 h-12 rounded-full bg-dark-surface-elevated border border-dark-outline flex items-center justify-center">
        <span className="material-symbols-outlined text-[24px] text-saffron" aria-hidden="true">lock</span>
      </div>
      <p className="font-label text-label-sm uppercase text-saffron tracking-[0.14em]">
        {rfqNumber} · SEALED BID VAULT
      </p>
      <h1 className="font-headline text-headline-lg text-on-dark-surface text-balance">
        {totalQuotesSubmitted} Vendor Quote(s) Sealed Until {new Date(bidDeadline).toLocaleString()}
      </h1>
      <p className="font-body text-body-md text-on-dark-muted max-w-lg">
        Blind-bid governance shields supplier pricing until tender close, or move tender status to Under Review to unseal submitted Proforma quotes now.
      </p>
      <Button variant="primary" onClick={onUnsealEarly} className="mt-2">
        Close Bidding &amp; Unseal Quotes Now
      </Button>
    </div>
  );
}
