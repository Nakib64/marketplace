import type { Metadata } from 'next';
import { OrdersListView } from '@/features/orders/components/OrdersListView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Purchase Orders & GRN Ledger | ${BRAND.name}`,
  description: 'Manage escrow-backed Purchase Orders, milestone releases, shipments, and warehouse GRNs.',
};

export default function DashboardOrdersPage() {
  return <OrdersListView />;
}
