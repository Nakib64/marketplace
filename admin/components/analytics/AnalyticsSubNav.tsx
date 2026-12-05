'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  TrendingUp,
  Users,
  Building,
  WalletCards,
  Briefcase,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ANALYTICS_NAV_ITEMS = [
  { label: 'Overview', href: '/analytics', icon: TrendingUp },
  { label: 'Specialists', href: '/analytics/freelancers', icon: Users },
  { label: 'Clients & Spend', href: '/analytics/clients', icon: Building },
  { label: 'Cash Flow', href: '/analytics/cash-flow', icon: WalletCards },
  { label: 'Jobs & RFQs', href: '/analytics/jobs', icon: Briefcase },
  { label: 'Bids & Proposals', href: '/analytics/proposals', icon: FileText },
];

export function AnalyticsSubNav() {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-outline scrollbar-none select-none">
      {ANALYTICS_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-full font-label text-label-md transition-colors duration-150 cursor-pointer shrink-0 border',
              isActive
                ? 'bg-dark-surface text-on-dark-surface border-dark-surface'
                : 'bg-surface-elevated hover:border-outline-strong text-on-surface-muted hover:text-on-surface border-outline'
            )}
          >
            <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-on-dark-surface' : 'text-primary')} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
