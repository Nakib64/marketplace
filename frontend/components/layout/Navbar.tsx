'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut, ArrowUpRight } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { RfqBasketButton } from '@/features/rfqs/components/RfqBasketButton';
import { cn } from '@/lib/utils';
import { PUBLIC_NAV, CLIENT_NAV, VENDOR_NAV } from './navLinks';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = isAuthenticated
    ? user?.role === 'CLIENT' ? CLIENT_NAV : VENDOR_NAV
    : PUBLIC_NAV;

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    router.push('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 md:h-20 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#141413]/8">
      <div className="max-w-7xl mx-auto h-full px-6 md:px-10 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <BrandThemeLogo className="w-7 h-7 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-serif text-xl md:text-[22px] font-medium tracking-[0.14em] uppercase text-[#141413]">
            {BRAND.name}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'text-[13px] tracking-wide transition-colors duration-200',
                pathname === item.href
                  ? 'text-[#141413] font-medium underline underline-offset-8 decoration-[#8B6B43]'
                  : 'text-[#63615B] hover:text-[#141413]'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          <RfqBasketButton />
          {isAuthenticated ? (
            <>
              <span className="text-xs text-[#63615B] hidden xl:inline">{user?.name || user?.email}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#63615B] hover:text-[#141413] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-xs font-medium tracking-wide text-[#141413] hover:text-[#8B6B43]">
                Sign In
              </Link>
              <Link
                href="/buyer/rfqs/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#141413] text-[#FAF9F6] text-xs font-medium tracking-wide hover:bg-[#262523] transition-colors"
              >
                Post RFQ <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="lg:hidden p-2 rounded-full border border-[#141413]/12 text-[#141413] cursor-pointer"
        >
          {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {menuOpen && (
        <div className="lg:hidden bg-[#FAF9F6] border-b border-[#141413]/10 px-6 py-5 space-y-4">
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="text-sm text-[#141413] py-1 border-b border-[#141413]/6">
                {item.label}
              </Link>
            ))}
          </div>
          {!isAuthenticated && (
            <div className="flex items-center gap-3 pt-2">
              <Link href="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-[#141413]">
                Sign In
              </Link>
              <Link href="/buyer/rfqs/new" onClick={() => setMenuOpen(false)} className="ml-auto px-4 py-2 rounded-full bg-[#141413] text-[#FAF9F6] text-xs font-medium">
                Post RFQ
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
