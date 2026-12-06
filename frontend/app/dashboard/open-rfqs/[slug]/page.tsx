import type { Metadata } from 'next';
import { RfqDetailView } from '@/features/rfqs/components/RfqDetailView';
import { BRAND } from '@/lib/brand';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, ' ')} — BOQ Tender | ${BRAND.name}`,
    description:
      'Inspect multi-line Bill of Quantities specs, ask clarifications, and submit an itemized Proforma Quote.',
  };
}

export default async function DashboardOpenRfqDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <RfqDetailView slug={slug} />;
}
