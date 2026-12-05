import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import { AdminKybQueueView } from '@/components/kyb/AdminKybQueueView';

export const metadata: Metadata = {
  title: 'KYB Compliance Queue | Banglance Admin',
  description: 'Review corporate BIN/VAT filings, Trade Licenses, bank accounts, and issue verified supplier/buyer badges.',
};

export default function AdminKybQueuePage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">KYB Corporate Compliance Queue</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Inspect Trade Licenses, BIN/VAT registrations, corporate bank accounts, and grant VERIFIED trade status.
        </p>
      </div>
      <AdminKybQueueView />
    </div>
  );
}
