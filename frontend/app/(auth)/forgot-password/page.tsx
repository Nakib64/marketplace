import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ForgotPasswordView } from '@/features/auth/components/ForgotPasswordView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Reset Password | ${BRAND.name}`,
  description: `Reset your ${BRAND.name} corporate procurement account password with a 6-character code.`,
};

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface">
          <div className="font-body text-body-sm text-on-surface-muted animate-pulse">
            Loading password recovery...
          </div>
        </div>
      }
    >
      <ForgotPasswordView />
    </Suspense>
  );
}
