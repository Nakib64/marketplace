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
    { href: '/#catalog', label: 'Catalog', icon: LayoutGrid },
    { href: '/jobs', label: 'RFQs', icon: FileText },
    { href: isAuthenticated ? '/wallet' : '/login', label: isAuthenticated ? 'Escrow' : 'Sign In', icon: ShieldCheck },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-[#141413]/8 z-40 px-2">
      <div className="h-full grid grid-cols-4 items-center">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-[10px] tracking-wide transition-colors',
                isActive ? 'text-[#141413] font-semibold' : 'text-[#63615B]'
              )}
            >
              <Icon className={cn('w-4 h-4', isActive && 'text-[#8B6B43]')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
