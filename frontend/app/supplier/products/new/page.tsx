import type { Metadata } from 'next';
import { SupplierProductStudioForm } from '@/features/products/components/SupplierProductStudioForm';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Publish Studio SKU | ${BRAND.name}`,
  description: 'Upload multi-angle product studio photographs and bulk MOQ price tiers.',
};

export default function NewSupplierProductPage() {
  return <SupplierProductStudioForm />;
}
