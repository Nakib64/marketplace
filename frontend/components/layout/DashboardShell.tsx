'use client';

import React, { useState } from 'react';
import { DashboardSidebar } from './DashboardSidebar';
import { RfqBasketButton } from '@/features/rfqs/components/RfqBasketButton';
import { RfqBasketDrawer } from '@/features/rfqs/components/RfqBasketDrawer';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import type { AccountType } from '@/types/user';

interface DashboardShellProps {
  initialAccountType: AccountType | null;
  children: React.ReactNode;
}

export function DashboardShell({ initialAccountType, children }: DashboardShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-surface text-on-surface font-body">
      {/* Mobile Workspace Top Header */}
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
        initialAccountType={initialAccountType}
      />

      <main className="flex-1 min-w-0 overflow-y-auto px-5 lg:px-10 py-8 lg:py-10">
        <div className="max-w-[1200px] mx-auto w-full">
          <RoleGuard initialAccountType={initialAccountType}>{children}</RoleGuard>
        </div>
      </main>

      <RfqBasketDrawer />
    </div>
  );
}
