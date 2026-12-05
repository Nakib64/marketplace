import type { Metadata } from 'next';
import { FileCheck } from 'lucide-react';
import { AdminDepositProofsView } from '@/components/orders/AdminDepositProofsView';

export const metadata: Metadata = {
  title: 'Bank Deposit Proofs | Meridian Admin',
  description: 'Verify Corporate ACH, SWIFT Wire, and cheque remittance slips to atomically fund Purchase Order escrow.',
};

export default function AdminDepositProofsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <FileCheck className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">Bank Deposit Proofs &amp; ACH / Wire Reconciliation</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Verify corporate ACH / SWIFT Wire slips and release Purchase Orders into funded USD escrow custody.
        </p>
      </div>
      <AdminDepositProofsView />
    </div>
  );
}
