import { Metadata } from 'next';
import { DisputeCenterView } from '@/features/disputes/components/DisputeCenterView';
import { BRAND } from '@/lib/brand';

interface DisputeCasePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DisputeCasePageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Dispute Case #${id} | ${BRAND.name}`,
    description: 'Escrow arbitration dossier, evidence submissions, and settlement allocation status.',
  };
}

export default async function DashboardDisputeCasePage({ params }: DisputeCasePageProps) {
  const { id } = await params;
  return <DisputeCenterView disputeId={id} />;
}
