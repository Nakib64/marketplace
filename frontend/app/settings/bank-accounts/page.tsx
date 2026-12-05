import type { Metadata } from 'next';
import { BankAccountsView } from '@/features/organizations/components/BankAccountsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Corporate Bank Accounts | ${BRAND.name}`,
  description: 'Configure verified corporate bank settlement accounts for EFT/RTGS payouts.',
};

export default function BankAccountsSettingsPage() {
  return <BankAccountsView />;
}
