import type { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { SupplierProductsDashboardView } from '@/features/products/components/SupplierProductsDashboardView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Manage Supplier SKUs | ${BRAND.name}`,
  description: 'Manage your organization studio SKUs, pricing brackets, and technical datasheets.',
};

export default function DashboardManageCatalogPage() {
  return (
    <RoleGuard allowedAccountTypes={['SUPPLIER', 'BOTH']} fallbackRedirect="/dashboard/catalog">
      <SupplierProductsDashboardView />
    </RoleGuard>
  );
}
