import { Metadata } from 'next';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { ClientSettingsView } from '@/features/client/components/ClientSettingsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Corporate Billing & Escrow Safe | ${BRAND.name}`,
  description: 'Manage buyer organization billing details, USD escrow preferences, and verification attestations.',
};

export default function DashboardBillingSettingsPage() {
  return (
    <RoleGuard allowedRoles={['CLIENT']}>
      <ClientSettingsView />
    </RoleGuard>
  );
}
