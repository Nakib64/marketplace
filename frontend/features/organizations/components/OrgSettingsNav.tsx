'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const LINKS = [
  { href: '/settings/organization', label: 'Organization & KYB' },
  { href: '/settings/team', label: 'Team & Approvals' },
  { href: '/settings/bank-accounts', label: 'Bank Accounts' },
];

export function OrgSettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2 border-b border-[#141413]/8 pb-4" aria-label="Organization settings">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'px-4 py-2 rounded-full text-xs font-medium transition-colors',
              active
                ? 'bg-[#141413] text-[#FAF9F6]'
                : 'bg-[#F4F3EF] text-[#63615B] hover:text-[#141413]'
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
