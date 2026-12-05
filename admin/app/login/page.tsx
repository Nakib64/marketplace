import type { Metadata } from 'next';
import Link from 'next/link';
import { AdminLoginForm } from '@/components/login/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Staff Gateway | Meridian Ops',
  description: 'Restricted to MERIDIAN Risk, KYB, and Treasury Officers.',
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen w-full bg-dark-surface text-on-dark-surface flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <Link
          href={process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}
          className="font-label text-label-md text-on-dark-muted hover:text-on-dark-surface transition-colors flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
          <span>Return to Marketplace</span>
        </Link>
      </div>

      <div className="w-full max-w-md rounded-md bg-dark-surface-elevated border border-dark-outline p-8">
        <AdminLoginForm />
      </div>
    </div>
  );
}
