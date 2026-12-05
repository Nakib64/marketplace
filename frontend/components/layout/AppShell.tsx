'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';
import { DashboardSidebar } from './DashboardSidebar';
import { RfqBasketDrawer } from '@/features/rfqs/components/RfqBasketDrawer';
import { RfqBasketButton } from '@/features/rfqs/components/RfqBasketButton';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';

interface AppShellProps {
  children: React.ReactNode;
}

const AUTH_ROUTES = new Set(['/login', '/register', '/verify-email', '/forgot-password']);

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const pathname = usePathname();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const isDashboardPage = pathname === '/dashboard' || pathname.startsWith('/dashboard/');

  if (AUTH_ROUTES.has(pathname)) {
    return <main className="min-h-screen flex flex-col bg-surface">{children}</main>;
  }

  if (isDashboardPage) {
    return (
      <div className="min-h-screen w-full flex flex-col lg:flex-row bg-surface text-on-surface font-body">
        {/* Mobile Top Bar matching Stitch Workspace Chrome */}
        <header className="lg:hidden h-16 px-4 bg-surface-elevated border-b border-outline flex items-center justify-between sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="w-10 h-10 rounded-sm border border-outline flex items-center justify-center text-on-surface hover:bg-surface-secondary cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="inline-flex items-center gap-2">
              <BrandThemeLogo className="w-[26px] h-[26px]" />
              <span className="font-title text-title-md tracking-widest uppercase text-on-surface">
                {BRAND.name}
              </span>
            </div>
          </div>
          <RfqBasketButton />
        </header>

        <DashboardSidebar
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 overflow-y-auto px-5 lg:px-10 py-8 lg:py-10">
          <div className="max-w-[1200px] mx-auto w-full">{children}</div>
        </main>

        <RfqBasketDrawer />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-[76px]">{children}</main>
      <Footer />
      <MobileNav />
      <RfqBasketDrawer />
    </>
  );
};
