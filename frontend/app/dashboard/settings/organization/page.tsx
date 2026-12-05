import type { Metadata } from 'next';
import { OrganizationSettingsView } from '@/features/organizations/components/OrganizationSettingsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Organization & KYB Settings | ${BRAND.name}`,
  description: 'Manage your company legal identity, factory details, and KYB compliance documents.',
};

export default function DashboardOrganizationSettingsPage() {
  return <OrganizationSettingsView />;
}
