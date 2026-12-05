import type { Metadata } from 'next';
import { OrderDetailView } from '@/features/orders/components/OrderDetailView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Purchase Order Execution | ${BRAND.name}`,
  description: 'Inspect Purchase Order milestones, fund Stripe Checkout or ACH/Wire proofs, log shipments, and verify GRNs.',
};

export default async function DashboardOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrderDetailView poId={id} />;
}
