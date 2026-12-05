import { Metadata } from 'next';
import { DisputeCenterView } from '@/features/disputes/components/DisputeCenterView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Dispute Arbitration Center | ${BRAND.name}`,
  description: 'Escrow dispute resolution dossiers, inspection evidence logs, and settlement outcomes.',
};

export default function DashboardDisputesPage() {
  return <DisputeCenterView />;
}
