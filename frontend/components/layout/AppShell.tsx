'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';
import { RfqBasketDrawer } from '@/features/rfqs/components/RfqBasketDrawer';

interface AppShellProps {
  children: React.ReactNode;
}

const AUTH_ROUTES = new Set(['/login', '/register', '/verify-email', '/forgot-password']);

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const pathname = usePathname();

  const isDashboardPage = pathname === '/dashboard' || pathname.startsWith('/dashboard/');

  if (AUTH_ROUTES.has(pathname) || isDashboardPage) {
    return <>{children}</>;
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
