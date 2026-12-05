import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import { AdminGovernanceView } from '@/components/settings/AdminGovernanceView';

export const metadata: Metadata = {
  title: 'Governance & 4-Eyes | Meridian Admin',
  description: 'Maker-Checker dual authorization queue, SHA-256 audit chain integrity, and collusion radar.',
};

export default function AdminGovernanceSettingsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">Enterprise Governance &amp; 4-Eyes Control</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Enforce Maker-Checker dual sign-off on high-value disbursements and verify tamper-evident audit chains.
        </p>
      </div>
      <AdminGovernanceView />
    </div>
  );
}
