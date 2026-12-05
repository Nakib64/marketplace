'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuthStore } from '@/stores/useAdminAuthStore';
import { adminAuthApi } from '@/lib/api/adminApi';
import { toast } from 'sonner';

export function AdminTopBar() {
  const router = useRouter();
  const { admin, logout } = useAdminAuthStore();

  const handleLogout = async () => {
    try {
      await adminAuthApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      logout();
      toast.success('Admin session ended securely');
      router.replace('/login');
    }
  };

  return (
    <header className="h-16 px-6 bg-surface-elevated border-b border-outline flex items-center justify-between shrink-0">
      <div className="flex items-center gap-2">
        <span className="font-title text-title-md text-on-surface">MERIDIAN Ops Console</span>
      </div>

      <div className="flex items-center gap-3">
        {admin && (
          <div className="flex items-center gap-3">
            <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-surface-secondary text-primary uppercase">
              {admin.role || 'SUPER_ADMIN'}
            </span>
            <span className="font-body text-body-sm text-on-surface hidden sm:inline">
              {admin.name}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full border border-outline font-label text-label-md text-coral-text hover:border-coral transition-colors duration-150 cursor-pointer"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
