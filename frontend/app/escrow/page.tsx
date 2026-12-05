import type { Metadata } from 'next';
import { EscrowProtectionView } from '@/features/home/components/EscrowProtectionView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `USD Escrow & Milestone Settlement | ${BRAND.name}`,
  description:
    'Ring-fenced USD escrow via Stripe Checkout and Corporate ACH / Wire rails with 30/40/30 GRN milestone release protection.',
};

export default function EscrowPage() {
  return <EscrowProtectionView />;
}
