import type { Metadata } from 'next';
import { SupplierStorefrontView } from '@/features/organizations/components/SupplierStorefrontView';
import { BRAND } from '@/lib/brand';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, ' ')} — Verified Supplier | ${BRAND.name}`,
    description:
      'View KYB-verified supplier showroom details, production capacity, and on-time metrics.',
  };
}

export default async function DashboardSupplierStorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SupplierStorefrontView slug={slug} />;
}
