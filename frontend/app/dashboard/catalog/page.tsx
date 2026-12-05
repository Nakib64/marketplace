import type { Metadata } from 'next';
import { SupplierProductsDashboardView } from '@/features/products/components/SupplierProductsDashboardView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Supplier Catalog | ${BRAND.name}`,
  description: 'Manage your organization studio SKUs, pricing brackets, and technical datasheets.',
};

export default function DashboardCatalogPage() {
  return <SupplierProductsDashboardView />;
}
