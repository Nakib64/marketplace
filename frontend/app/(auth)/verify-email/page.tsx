import type { Metadata } from 'next';
import { Suspense } from 'react';
import { VerifyEmailView } from '@/features/auth/components/VerifyEmailView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Verify Email | ${BRAND.name}`,
  description: `Verify your corporate account to activate KYB onboarding, RFQs, Purchase Order escrow, and Stripe & ACH payouts on ${BRAND.name}.`,
};

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface">
          <div className="font-body text-body-sm text-on-surface-muted animate-pulse">
            Loading verification...
          </div>
        </div>
      }
    >
      <VerifyEmailView />
    </Suspense>
  );
}
