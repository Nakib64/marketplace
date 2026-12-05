import { Metadata } from 'next';
import { TransactionsLedgerView } from '@/features/transactions/components/TransactionsLedgerView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Transaction Ledger & Proofs | ${BRAND.name}`,
  description: 'Auditable USD escrow transaction ledger, Stripe checkout receipts, and institutional accounting exports.',
};

export default function DashboardTransactionsPage() {
  return <TransactionsLedgerView />;
}
