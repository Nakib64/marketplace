import type { Metadata } from 'next';
import { QuoteComparisonMatrixView } from '@/features/rfqs/components/QuoteComparisonMatrixView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Quote Comparison Matrix | ${BRAND.name}`,
  description: 'Compare normalized landed costs, lead times, tax, and supplier credentials side by side.',
};

export default async function DashboardRfqQuotesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <QuoteComparisonMatrixView rfqId={id} />;
}
