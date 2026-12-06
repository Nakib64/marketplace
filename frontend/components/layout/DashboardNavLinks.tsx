'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Briefcase,
  Package,
  Users,
  FileCheck2,
  MessageSquare,
  Wallet,
  Receipt,
  ShieldAlert,
  PlusCircle,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardNavLinksProps {
  pathname: string;
  role?: string;
  onItemClick?: () => void;
}

export const DashboardNavLinks: React.FC<DashboardNavLinksProps> = ({
  pathname,
  role,
  onItemClick,
}) => {
  const isBuyer = role === 'CLIENT' || role === 'BUYER';
  const isSupplier = role === 'FREELANCER' || role === 'SUPPLIER' || role === 'BOTH';
  const showBuyer = isBuyer || role === 'BOTH';

  const mainNavItems = [
    {
      label: showBuyer ? 'RFQs' : 'Dashboard',
      href: showBuyer ? '/dashboard/rfqs' : '/dashboard',
      icon: LayoutDashboard,
      active: showBuyer
        ? pathname.startsWith('/dashboard/rfqs') && pathname !== '/dashboard/rfqs/new'
        : pathname === '/dashboard',
    },
    {
      label: 'Catalog',
      href: '/dashboard/catalog',
      icon: Package,
      active: pathname.startsWith('/dashboard/catalog'),
    },
    {
      label: showBuyer ? 'Post BOQ RFQ' : 'Open RFQs',
      href: showBuyer ? '/dashboard/rfqs/new' : '/dashboard/open-rfqs',
      icon: showBuyer ? PlusCircle : Briefcase,
      active: showBuyer ? pathname === '/dashboard/rfqs/new' : pathname.startsWith('/dashboard/open-rfqs'),
    },
    {
      label: 'Suppliers',
      href: '/dashboard/suppliers',
      icon: Users,
      active: pathname.startsWith('/dashboard/suppliers'),
    },
    {
      label: 'Orders',
      href: '/dashboard/orders',
      icon: FileCheck2,
      active: pathname.startsWith('/dashboard/orders') || pathname.startsWith('/dashboard/contracts'),
    },
    ...(showBuyer
      ? [
          {
            label: 'Approvals',
            href: '/dashboard/approvals',
            icon: UserCheck,
            active: pathname.startsWith('/dashboard/approvals'),
          },
        ]
      : []),
    ...(isSupplier
      ? [
          {
            label: 'My SKUs',
            href: '/dashboard/catalog/manage',
            icon: Package,
            active: pathname.startsWith('/dashboard/catalog/manage'),
          },
        ]
      : []),
    {
      label: 'Messages',
      href: '/dashboard/messages',
      icon: MessageSquare,
      active: pathname.startsWith('/dashboard/messages'),
    },
  ];

  const financialItems = [
    {
      label: 'Wallet',
      href: '/dashboard/wallet',
      icon: Wallet,
      active: pathname.startsWith('/dashboard/wallet'),
    },
    {
      label: 'Transactions',
      href: '/dashboard/transactions',
      icon: Receipt,
      active: pathname.startsWith('/dashboard/transactions'),
    },
    {
      label: 'Disputes',
      href: '/dashboard/disputes',
      icon: ShieldAlert,
      active: pathname.startsWith('/dashboard/disputes'),
    },
  ];

  const accountItems = [
    {
      label: isBuyer ? 'Company Settings' : 'Organization & KYB',
      href: isBuyer ? '/dashboard/settings/billing' : '/dashboard/settings/organization',
      icon: UserCheck,
      active: isBuyer
        ? pathname === '/dashboard/settings/billing'
        : pathname.startsWith('/dashboard/settings/organization'),
    },
  ];

  return (
    <div className="flex flex-col gap-6 py-2 px-3 overflow-y-auto">
      {/* Primary Workspace */}
      <div className="flex flex-col gap-1">
        <span className="px-3 text-[11px]  uppercase tracking-wider text-outline">
          Workspace
        </span>
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group',
                item.active
                  ? 'bg-surface-container-high text-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 transition-colors',
                  item.active ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Escrow & Finance */}
      <div className="flex flex-col gap-1">
        <span className="px-3 text-[11px]  uppercase tracking-wider text-outline">
          Payments &amp; Activity
        </span>
        {financialItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group',
                item.active
                  ? 'bg-surface-container-high text-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 transition-colors',
                  item.active ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Account & Identity */}
      <div className="flex flex-col gap-1">
        <span className="px-3 text-[11px]  uppercase tracking-wider text-outline">
          Account
        </span>
        {accountItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group',
                item.active
                  ? 'bg-surface-container-high text-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              )}
            >
              <Icon
                className={cn(
                  'w-4 h-4 transition-colors',
                  item.active ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
