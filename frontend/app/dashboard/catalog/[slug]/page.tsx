import type { Metadata } from 'next';
import { ProductDetailView } from '@/features/products/components/ProductDetailView';
import { BRAND } from '@/lib/brand';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const formatted = slug.replace(/-/g, ' ');
  return {
    title: `${formatted} — MOQ & Technical Specs | ${BRAND.name}`,
    description:
      'Inspect technical specifications, tiered bulk pricing brackets, escrow advance, and KYB supplier details.',
  };
}

export default async function DashboardCatalogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}
