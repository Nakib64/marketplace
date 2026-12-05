import type { Metadata } from 'next';
import { RegisterView } from '@/features/auth/components/RegisterView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Create an Account | ${BRAND.name}`,
  description: `Register your corporate organization on ${BRAND.name} for wholesale catalog sourcing, sealed RFQs, and escrow Purchase Orders.`,
};

export default function RegisterPage() {
  return <RegisterView />;
}
