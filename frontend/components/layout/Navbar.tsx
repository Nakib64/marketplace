'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut } from 'lucide-react';
import { authApi } from '@/features/auth/api/authApi';
import { resolveAccountTypeFromSession } from '@/lib/auth/decodeTokenClaims';
import { useAuthStore } from '@/stores/useAuthStore';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { RfqBasketButton } from '@/features/rfqs/components/RfqBasketButton';
import { cn } from '@/lib/utils';
import { PUBLIC_NAV, CLIENT_NAV, VENDOR_NAV } from './navLinks';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, accessToken, refreshToken, isAuthenticated, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollRatio(docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const tokenAccountType = resolveAccountTypeFromSession({ accessToken, refreshToken, user });
  const navItems = isAuthenticated
    ? tokenAccountType === 'BUYER'
      ? CLIENT_NAV
      : VENDOR_NAV
    : PUBLIC_NAV;

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors when clearing session
    } finally {
      logout();
      setMenuOpen(false);
      router.push('/');
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 z-[60] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-primary origin-left transition-transform duration-75 ease-out"
          style={{ transform: `scaleX(${scrollRatio})` }}
        />
      </div>

      <header className="fixed top-0 inset-x-0 z-50 h-[76px] bg-surface border-b border-outline">
        <div className="max-w-[1360px] mx-auto h-full px-5 lg:px-10 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-3 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary group"
          >
            <BrandThemeLogo className="w-[30px] h-[30px] transition-transform duration-150 group-hover:scale-105" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-surface">
              {BRAND.name}
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-8 h-full">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && !item.href.startsWith('/#') && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'font-label text-label-lg h-full inline-flex items-center transition-colors duration-state-change',
                    isActive
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-on-surface-muted hover:text-on-surface'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-3 sm:gap-5 shrink-0">
            <RfqBasketButton />
            {isAuthenticated ? (
              <>
                <span className="font-body text-body-sm text-on-surface-muted hidden xl:inline">
                  {user?.name || user?.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-coral-text hover:text-error cursor-pointer transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-block font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change"
                >
                  Sign In
                </Link>
                <Link
                  href="/dashboard/rfqs/new"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-on-primary px-5 py-2.5 hover:bg-primary-hover transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">Post RFQ ↗</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline bg-surface-elevated text-on-surface cursor-pointer"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden bg-surface-elevated border-b border-outline px-5 py-5 space-y-4">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="font-label text-label-lg text-on-surface py-2 border-b border-outline hover:text-primary transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3 pt-2">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="font-label text-label-lg text-coral-text"
                >
                  Sign Out
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="font-label text-label-lg text-on-surface"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/dashboard/rfqs/new"
                    onClick={() => setMenuOpen(false)}
                    className="ml-auto rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md"
                  >
                    Post RFQ ↗
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
