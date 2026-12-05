import type { Metadata } from 'next';
import { RfqFormView } from '@/features/rfqs/components/RfqFormView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Create Multi-Line BOQ RFQ | ${BRAND.name}`,
  description: 'Build a structured Bill of Quantities tender from your catalog basket or CSV import.',
};

export default async function DashboardNewRfqPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; sku?: string; qty?: string }>;
}) {
  const { from, sku, qty } = await searchParams;
  return (
    <RfqFormView
      fromBasket={from === 'basket'}
      prefillSku={sku}
      prefillQty={qty ? Number(qty) : undefined}
    />
  );
}
