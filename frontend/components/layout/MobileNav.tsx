'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, FileText, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/lib/utils';

export const MobileNav: React.FC = () => {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();

  const navItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/dashboard/collections', label: 'Collections', icon: LayoutGrid },
    { href: '/dashboard/open-rfqs', label: 'RFQs', icon: FileText },
    { href: isAuthenticated ? '/dashboard/wallet' : '/escrow', label: 'Escrow', icon: ShieldCheck },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface border-t border-outline z-40 px-2">
      <div className="h-full grid grid-cols-4 items-center">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 font-label text-label-md transition-colors duration-state-change',
                isActive ? 'text-primary' : 'text-on-surface-muted'
              )}
            >
              <Icon className={cn('w-4 h-4', isActive && 'text-primary')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
