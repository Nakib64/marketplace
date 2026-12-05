import type { Metadata } from 'next';
import { BuyerRfqsDashboardView } from '@/features/rfqs/components/BuyerRfqsDashboardView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Buyer BOQ RFQs | ${BRAND.name}`,
  description: 'Manage your multi-line BOQ tenders and evaluate sealed vendor quotes.',
};

export default function DashboardRfqsPage() {
  return <BuyerRfqsDashboardView />;
}
