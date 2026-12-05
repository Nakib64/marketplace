import type { Metadata } from 'next';
import { CorporateWalletView } from '@/features/orders/components/CorporateWalletView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Organization Treasury & Payouts | ${BRAND.name}`,
  description: 'Manage organization USD escrow settlements, Stripe Connect & ACH/Wire accounts, and disbursement requests.',
};

export default function DashboardWalletPage() {
  return <CorporateWalletView />;
}
