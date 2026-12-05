'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';
import { DashboardSidebar } from './DashboardSidebar';
import { RfqBasketDrawer } from '@/features/rfqs/components/RfqBasketDrawer';
import { BRAND } from '@/lib/brand';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const pathname = usePathname();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const isDashboardPage =
    (pathname.startsWith('/client/') || pathname === '/client') ||
    (pathname.startsWith('/buyer/') || pathname === '/buyer') ||
    ((pathname.startsWith('/freelancer/') || pathname === '/freelancer') && !pathname.startsWith('/freelancers')) ||
    ((pathname.startsWith('/supplier/') || pathname === '/supplier') && !pathname.startsWith('/suppliers')) ||
    pathname.startsWith('/orders') ||
    pathname.startsWith('/contracts') ||
    pathname.startsWith('/wallet') ||
    pathname.startsWith('/messages') ||
    pathname.startsWith('/transactions') ||
    pathname.startsWith('/disputes') ||
    pathname.startsWith('/settings');

  // Dedicated auth canvas for login & forgot-password matching theme
  if (pathname === '/login' || pathname === '/forgot-password') {
    return <main className="min-h-screen flex flex-col">{children}</main>;
  }

  if (isDashboardPage) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-background text-on-surface font-sans">
        {/* Animated Hover Sidebar on Desktop, Drawer on Mobile */}
        <DashboardSidebar
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
        />

        {/* Dashboard Workspace Layout - Flexible width transition without topbar */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden transition-all duration-300 ease-in-out">
          {/* Mobile hamburger banner only on small mobile viewports (< md) */}
          <div className="md:hidden h-14 border-b border-[#141413]/8 flex items-center justify-between px-4 bg-[#FAF9F6] shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 rounded-full text-[#141413] hover:bg-[#EAE7E0] active:scale-95 transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md border border-[#141413]/20 flex items-center justify-center text-[11px] font-serif font-semibold text-[#141413]">
                {BRAND.name.charAt(0)}
              </div>
              <span className="font-serif text-sm font-medium tracking-[0.16em] uppercase text-[#141413]">
                {BRAND.name}
              </span>
            </div>
          </div>

          <main className="flex-1 overflow-y-auto w-full transition-all duration-300 ease-in-out">
            {children}
          </main>
        </div>
        <RfqBasketDrawer />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-16 md:pt-20">{children}</main>
      <Footer />
      <MobileNav />
      <RfqBasketDrawer />
    </>
  );
};
