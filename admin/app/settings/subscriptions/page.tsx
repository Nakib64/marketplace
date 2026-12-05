import type { Metadata } from 'next';
import { Layers } from 'lucide-react';
import { AdminSubscriptionsView } from '@/components/settings/AdminSubscriptionsView';

export const metadata: Metadata = {
  title: 'Supplier Plans & Quotas | Meridian Admin',
  description: 'Configure supplier subscription tiers, SKU quotas, RFQ bid caps, and commission discounts.',
};

export default function AdminSubscriptionsSettingsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">Supplier Plans &amp; Quota Controls</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Configure pricing, active SKU limits, monthly RFQ bid quotas, and PO commission discounts per tier.
        </p>
      </div>
      <AdminSubscriptionsView />
    </div>
  );
}
