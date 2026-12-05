import type { Metadata } from 'next';
import { Layers } from 'lucide-react';
import { AdminCatalogView } from '@/components/catalog/AdminCatalogView';

export const metadata: Metadata = {
  title: 'Product Catalog SKUs | Banglance Admin',
  description: 'Audit wholesale B2B catalog SKUs, verified supplier stock listings, and deactivate non-compliant items.',
};

export default function AdminCatalogPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">Wholesale Product Catalog SKUs</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Inspect supplier wholesale listings, pricing tiers, MOQs, and enforce catalog compliance.
        </p>
      </div>
      <AdminCatalogView />
    </div>
  );
}
