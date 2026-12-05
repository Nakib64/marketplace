import { Metadata } from 'next';
import { ContractDetailsView } from '@/features/contracts/components/ContractDetailsView';
import { BRAND } from '@/lib/brand';

interface ContractPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ContractPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Contract #${id} | ${BRAND.name}`,
    description: 'Milestone verification, deliverable submission, and USD escrow tracking.',
  };
}

export default async function DashboardContractDetailPage({ params }: ContractPageProps) {
  const { id } = await params;
  return <ContractDetailsView contractId={id} />;
}
