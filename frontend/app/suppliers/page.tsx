import type { Metadata } from 'next';
import { SuppliersDirectoryView } from '@/features/organizations/components/SuppliersDirectoryView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Verified Suppliers & Manufacturers | ${BRAND.name}`,
  description: 'Browse KYB-verified industrial manufacturers, textile mills, and B2B exporters.',
};

export default function SuppliersDirectoryPage() {
  return <SuppliersDirectoryView />;
}
