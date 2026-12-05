import { Metadata } from 'next';
import { MilestoneReviewView } from '@/features/contracts/components/MilestoneReviewView';
import { BRAND } from '@/lib/brand';

interface MilestoneReviewPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: MilestoneReviewPageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Review Milestone • Contract #${id} | ${BRAND.name}`,
    description: 'Review submitted work deliverables and authorize USD escrow milestone release.',
  };
}

export default async function DashboardMilestoneReviewPage({ params }: MilestoneReviewPageProps) {
  const { id } = await params;
  return <MilestoneReviewView contractId={id} />;
}
