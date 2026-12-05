import type { Metadata } from 'next';
import { TeamManagementView } from '@/features/organizations/components/TeamManagementView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Team & Approval Limits | ${BRAND.name}`,
  description: 'Manage procurement team roles and per-order USD spending approval limits.',
};

export default function DashboardTeamSettingsPage() {
  return <TeamManagementView />;
}
