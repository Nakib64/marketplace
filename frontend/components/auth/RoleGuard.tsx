'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { authApi } from '@/features/auth/api/authApi';
import { resolveAccountTypeFromSession } from '@/lib/auth/decodeTokenClaims';
import { useAuthStore } from '@/stores/useAuthStore';
import type { AccountType, UserRole } from '@/types/user';

interface RoleGuardProps {
  allowedRoles?: UserRole[];
  allowedAccountTypes?: AccountType[];
  initialAccountType?: AccountType | null;
  children: React.ReactNode;
  fallbackRedirect?: string;
}

export function RoleGuard({
  allowedRoles,
  allowedAccountTypes,
  initialAccountType,
  children,
  fallbackRedirect,
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, accessToken, refreshToken, isAuthenticated, syncSessionUser, logout } =
    useAuthStore();
  const [hasMounted, setHasMounted] = useState(false);
  const [sessionVerified, setSessionVerified] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (!hasMounted) return;

    let active = true;

    const verify = async () => {
      try {
        const me = await authApi.getMe();
        if (!active) return;
        if (me?.id) {
          syncSessionUser(me);
          setSessionVerified(true);
        } else {
          logout();
          router.replace(`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
        }
      } catch (err: any) {
        if (!active) return;
        const status = err?.response?.status;
        if (status === 401 || status === 403 || !isAuthenticated) {
          logout();
          router.replace(`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
        } else {
          setSessionVerified(true);
        }
      }
    };

    if (sessionVerified && isAuthenticated && user?.id) {
      return () => {
        active = false;
      };
    }

    verify();
    return () => {
      active = false;
    };
  }, [hasMounted, sessionVerified, isAuthenticated, user?.id, pathname, router, syncSessionUser, logout]);

  const effectiveAccountType = resolveAccountTypeFromSession({
    accessToken,
    refreshToken,
    tokenAccountType: initialAccountType,
    user,
  });

  const roleAllowed =
    !allowedRoles?.length || (user?.role ? allowedRoles.includes(user.role) : false);
  const accountTypeAllowed =
    !allowedAccountTypes?.length || allowedAccountTypes.includes(effectiveAccountType);
  const isAuthorized = roleAllowed && accountTypeAllowed;

  useEffect(() => {
    if (!hasMounted || !sessionVerified) return;
    if (!isAuthenticated || !user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
      return;
    }
    if (!isAuthorized) {
      router.replace(fallbackRedirect || '/dashboard');
    }
  }, [
    hasMounted,
    sessionVerified,
    isAuthenticated,
    user,
    isAuthorized,
    fallbackRedirect,
    pathname,
    router,
  ]);

  if (!hasMounted || !sessionVerified) {
    return (
      <div className="space-y-6 py-4">
        <div className="h-24 rounded-md bg-surface-secondary border border-outline animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-md bg-surface-secondary border border-outline animate-pulse" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <span className="font-body text-body-sm text-on-surface-muted animate-pulse">
          Redirecting to sign in...
        </span>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center mb-4 border border-error/20">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="font-headline text-headline-sm text-on-surface mb-1">Access Restricted</h2>
        <p className="font-body text-body-sm text-on-surface-muted max-w-sm">
          This workspace route requires{' '}
          {(allowedAccountTypes || allowedRoles || []).join(' / ')} access permissions.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
