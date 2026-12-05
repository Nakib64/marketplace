import type { Metadata } from 'next';
import { BankAccountsView } from '@/features/organizations/components/BankAccountsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Corporate Bank Accounts | ${BRAND.name}`,
  description: 'Configure verified corporate USD settlement accounts for Stripe Connect, ACH & SWIFT Wire payouts.',
};

export default function DashboardBankAccountsSettingsPage() {
  return <BankAccountsView />;
}
