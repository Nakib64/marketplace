import type { Metadata } from 'next';
import { SuppliersDirectoryView } from '@/features/organizations/components/SuppliersDirectoryView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `KYB Audited Suppliers & Mills | ${BRAND.name}`,
  description:
    'Browse KYB-verified global factories and wholesale mills inspected for trade license, tax ID, and on-time USD delivery.',
};

export default function DashboardSuppliersPage() {
  return <SuppliersDirectoryView />;
}
