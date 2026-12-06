import React from 'react';
import { cookies, headers } from 'next/headers';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { verifyCustomerSessionCookies } from '@/lib/auth/verifySessionTokens';
import type { AccountType } from '@/types/user';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const headerAccountType = headerList.get('x-meridian-account-type') as AccountType | null;

  let tokenAccountType: AccountType | null =
    headerAccountType === 'BUYER' || headerAccountType === 'SUPPLIER' || headerAccountType === 'BOTH'
      ? headerAccountType
      : null;

  if (!tokenAccountType) {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('access_token')?.value;
    const refreshToken = cookieStore.get('refresh_token')?.value;
    const verified = await verifyCustomerSessionCookies(accessToken, refreshToken);
    tokenAccountType = verified?.accountType ?? null;
  }

  return <DashboardShell initialAccountType={tokenAccountType}>{children}</DashboardShell>;
}
