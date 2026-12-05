'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, ShieldAlert } from 'lucide-react';
import { authApi } from '@/features/auth/api/authApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { resolveAccountType, type AccountType, type UserRole } from '@/types/user';

interface RoleGuardProps {
  allowedRoles?: UserRole[];
  allowedAccountTypes?: AccountType[];
  children: React.ReactNode;
  fallbackRedirect?: string;
}

export function RoleGuard({
  allowedRoles,
  allowedAccountTypes,
  children,
  fallbackRedirect,
}: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, updateUser, logout } = useAuthStore();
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
        // Hydrate / validate active session via access+refresh token cookies or bearer token
        const me = await authApi.getMe();
        if (!active) return;
        if (me?.id) {
          updateUser(me);
          setSessionVerified(true);
        } else {
          logout();
          router.replace(`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
        }
      } catch {
        if (!active) return;
        logout();
        router.replace(`/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, [hasMounted, pathname, router, updateUser, logout]);

  const effectiveAccountType = resolveAccountType(user);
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
  }, [hasMounted, sessionVerified, isAuthenticated, user, isAuthorized, fallbackRedirect, pathname, router]);

  if (!hasMounted || !sessionVerified) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-xs text-on-surface-variant animate-pulse font-medium">
          Verifying secure workspace session...
        </span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-xs text-on-surface-variant">Redirecting to sign in...</span>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center mb-4 border border-error/20">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-on-surface mb-1">Access Restricted</h2>
        <p className="text-xs text-on-surface-variant max-w-sm mb-4">
          This section requires {(allowedAccountTypes || allowedRoles || []).join(' / ').toLowerCase()} permissions. Redirecting to your dashboard...
        </p>
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}
