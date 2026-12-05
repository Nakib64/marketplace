import type { Metadata } from 'next';
import { CorporateWalletView } from '@/features/orders/components/CorporateWalletView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Organization Treasury & Payouts | ${BRAND.name}`,
  description: 'Manage organization escrow settlements, verified Bank EFT/RTGS accounts, and disbursement requests.',
};

export default function WalletPage() {
  return <CorporateWalletView />;
}
