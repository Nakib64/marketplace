import type { Metadata } from 'next';
import { CollectionsView } from '@/features/home/components/CollectionsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Industrial Sourcing Collections | ${BRAND.name}`,
  description:
    'Explore curated B2B wholesale collections across packaging, textiles, industrial hardware, safety PPE, corporate furniture, and factory compliance.',
};

export default function DashboardCollectionsPage() {
  return <CollectionsView />;
}
