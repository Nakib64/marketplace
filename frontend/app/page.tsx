import type { Metadata } from 'next';
import { HeroSection } from '@/features/home/components/HeroSection';
import { ProcurementMetrics } from '@/features/home/components/ProcurementMetrics';
import { CategoryLookbook } from '@/features/home/components/CategoryLookbook';
import { CuratedCatalogGrid } from '@/features/home/components/CuratedCatalogGrid';
import { InteractiveProcurementFlow } from '@/features/home/components/InteractiveProcurementFlow';
import { SupplierSpotlight } from '@/features/home/components/SupplierSpotlight';
import { BottomCTA } from '@/features/home/components/BottomCTA';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `${BRAND.name} | ${BRAND.tagline}`,
  description: BRAND.description,
};

export default function HomePage() {
  return (
    <div className="flex flex-col w-full min-h-screen">
      <HeroSection />
      <ProcurementMetrics />
      <CategoryLookbook />
      <CuratedCatalogGrid />
      <InteractiveProcurementFlow />
      <SupplierSpotlight />
      <BottomCTA />
    </div>
  );
}
