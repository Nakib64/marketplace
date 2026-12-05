import type { Metadata } from 'next';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Sign In | ${BRAND.name}`,
  description: `Sign in to ${BRAND.name} corporate B2B procurement, RFQ, and escrow platform.`,
};

export default function LoginPage() {
  return <LoginForm />;
}
