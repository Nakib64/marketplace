import type { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { SupplierProductStudioForm } from '@/features/products/components/SupplierProductStudioForm';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Publish Studio SKU | ${BRAND.name}`,
  description: 'Upload multi-angle product studio photographs and bulk MOQ USD price tiers.',
};

export default function DashboardNewCatalogSkuPage() {
  return (
    <RoleGuard allowedAccountTypes={['SUPPLIER', 'BOTH']} fallbackRedirect="/dashboard/catalog">
      <SupplierProductStudioForm />
    </RoleGuard>
  );
}
