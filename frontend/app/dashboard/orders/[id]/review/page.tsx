import type { Metadata } from 'next';
import { VendorScorecardForm } from '@/features/orders/components/VendorScorecardForm';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Supplier Performance Scorecard | ${BRAND.name}`,
  description: 'Rate supplier quality, delivery timeliness, communication, and documentation accuracy.',
};

export default async function DashboardOrderReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VendorScorecardForm poId={id} />;
}
