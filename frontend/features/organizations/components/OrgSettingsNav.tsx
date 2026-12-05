'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/dashboard/settings/organization', label: 'Organization & KYB' },
  { href: '/dashboard/settings/team', label: 'Team & Approval Limits' },
  { href: '/dashboard/settings/bank-accounts', label: 'Corporate Bank Accounts' },
];

export function OrgSettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-2 border-b border-outline pb-4" aria-label="Organization settings">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'px-4 py-2 rounded-full font-label text-label-md transition-colors duration-state-change',
              active
                ? 'bg-dark-surface text-on-dark-surface'
                : 'bg-surface-elevated border border-outline text-on-surface-muted hover:text-on-surface hover:border-outline-strong'
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
