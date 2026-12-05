import type { Metadata } from 'next';
import { UnifiedDashboardView } from '@/features/dashboard/components/UnifiedDashboardView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Workspace Dashboard | ${BRAND.name}`,
  description:
    'Manage corporate sourcing RFQs, escrow Purchase Orders, shipments, GRNs, and USD treasury payouts.',
};

export default function DashboardHomePage() {
  return <UnifiedDashboardView />;
}
