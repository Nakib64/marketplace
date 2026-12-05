'use client';

import React from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface SealedBidVaultCardProps {
  rfqNumber: string;
  bidDeadline: string;
  totalQuotesSubmitted: number;
  onUnsealEarly: () => void;
}

export function SealedBidVaultCard({ rfqNumber, bidDeadline, totalQuotesSubmitted, onUnsealEarly }: SealedBidVaultCardProps) {
  return (
    <div className="max-w-3xl mx-auto my-12 rounded-3xl bg-[#141413] text-[#FAF9F6] p-10 text-center space-y-5">
      <Lock className="w-8 h-8 text-[#C8A87E] mx-auto" />
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#C8A87E]">{rfqNumber} · Sealed Bid Vault</p>
      <h1 className="font-serif text-3xl font-medium">
        {totalQuotesSubmitted} Vendor Quote(s) Sealed Until {new Date(bidDeadline).toLocaleString()}
      </h1>
      <p className="text-xs text-[#B8B3A8] max-w-md mx-auto">
        Blind-bid governance shields pricing until tender close, or move status to Under Review to evaluate submitted Proformas now.
      </p>
      <Button variant="secondary" onClick={onUnsealEarly}>Close Bidding & Unseal Quotes Now</Button>
    </div>
  );
}
