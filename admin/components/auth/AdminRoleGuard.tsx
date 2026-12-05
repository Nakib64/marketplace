'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { adminAuthApi } from '@/lib/api/adminApi';
import { useAdminAuthStore } from '@/stores/useAdminAuthStore';
import { ShieldAlert } from 'lucide-react';

export function AdminRoleGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, updateAdmin, logout } = useAdminAuthStore();
  const [isHydrated, setIsHydrated] = useState(false);
  const [sessionVerified, setSessionVerified] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated || pathname === '/login') {
      if (pathname === '/login') setSessionVerified(true);
      return;
    }

    let active = true;
    const verify = async () => {
      try {
        const profile = await adminAuthApi.getProfile();
        if (!active) return;
        if (profile?.id) {
          updateAdmin(profile);
          setSessionVerified(true);
        } else {
          logout();
          router.replace('/login');
        }
      } catch {
        if (!active) return;
        logout();
        router.replace('/login');
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [isHydrated, pathname, router, updateAdmin, logout]);

  if (!isHydrated || (!sessionVerified && pathname !== '/login')) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-surface-dim">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-xs uppercase tracking-widest text-on-surface-variant font-medium">Initializing System Shell...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && pathname !== '/login') {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-surface-dim">
        <div className="flex flex-col items-center gap-3 text-center">
          <ShieldAlert className="h-10 w-10 text-amber-500 animate-pulse" />
          <p className="text-sm font-semibold text-on-surface">Authentication Required</p>
          <p className="text-xs text-on-surface-variant">Redirecting to Secure Gateway...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
