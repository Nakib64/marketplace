import type { Metadata } from 'next';
import { FinanceApprovalsView } from '@/features/orders/components/FinanceApprovalsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Finance Approval Inbox | ${BRAND.name}`,
  description: 'Review and sign off corporate Purchase Orders exceeding buyer procurement limits.',
};

export default function DashboardApprovalsPage() {
  return <FinanceApprovalsView />;
}
