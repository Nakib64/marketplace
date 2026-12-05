'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sliders,
  ShieldCheck,
  WalletCards,
  FileCheck,
  Bell,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const SETTINGS_TABS = [
  { label: 'General & Circuit Breakers', href: '/settings', icon: Sliders },
  { label: 'Security & Access (SSO/MFA)', href: '/settings/security', icon: ShieldCheck },
  { label: 'Escrow & Gateways', href: '/settings/billing', icon: WalletCards },
  { label: 'KYC & Compliance', href: '/settings/compliance', icon: FileCheck },
  { label: 'Webhooks & Alerts', href: '/settings/notifications', icon: Bell },
];

export function EnterpriseSettingsSubNav() {
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-3 border-b border-outline scrollbar-none select-none">
      {SETTINGS_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-full font-label text-label-md transition-colors whitespace-nowrap cursor-pointer shrink-0 border',
              isActive
                ? 'bg-dark-surface text-on-dark-surface border-dark-surface'
                : 'bg-surface-elevated hover:border-outline-strong text-on-surface-muted hover:text-on-surface border-outline'
            )}
          >
            <Icon className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-on-dark-surface' : 'text-primary')} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
