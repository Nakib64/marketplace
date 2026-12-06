import type { Metadata } from 'next';
import { ProductsCatalogView } from '@/features/products/components/ProductsCatalogView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Verified B2B Catalog & MOQ Tiers | ${BRAND.name}`,
  description:
    'Source studio-photographed industrial packaging, fabrics, hardware, and workspace SKUs with live tiered MOQ pricing.',
};

export default async function DashboardCatalogBrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q, category } = await searchParams;
  return <ProductsCatalogView initialQuery={q} initialCategory={category} />;
}
