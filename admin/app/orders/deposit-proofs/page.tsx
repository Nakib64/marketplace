import type { Metadata } from 'next';
import { FileCheck } from 'lucide-react';
import { AdminDepositProofsView } from '@/components/orders/AdminDepositProofsView';

export const metadata: Metadata = {
  title: 'Bank Deposit Proofs | Banglance Admin',
  description: 'Verify EFT, RTGS, and corporate cheque bank slips to atomically fund Purchase Order escrow.',
};

export default function AdminDepositProofsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <FileCheck className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">Bank Deposit Proofs &amp; EFT Reconciliation</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Verify corporate bank EFT/RTGS slips and release Purchase Orders into funded escrow custody.
        </p>
      </div>
      <AdminDepositProofsView />
    </div>
  );
}
