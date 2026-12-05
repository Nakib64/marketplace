'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { authApi } from '@/features/auth/api/authApi';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRfqCartStore } from '@/stores/useRfqCartStore';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { resolveAccountType } from '@/types/user';

interface DashboardSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SidebarNavItem {
  label: string;
  href: string;
  iconName: string;
  active: boolean;
}

const emptySubscribe = () => () => {};

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const openBasket = useRfqCartStore((s) => s.setOpen);
  const storeBasketCount = useRfqCartStore((s) => s.items.length);
  const hydratedBasketCount = useSyncExternalStore(
    emptySubscribe,
    () => useRfqCartStore.getState().items.length,
    () => 0,
  );
  const basketCount = hydratedBasketCount === 0 ? 0 : storeBasketCount;

  const isBuyer = resolveAccountType(user) === 'BUYER';
  const displayName =
    user?.clientProfile?.companyName ||
    user?.name ||
    user?.email?.split('@')[0] ||
    'Procurement Desk';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('') || 'MR';
  const isVerified = user?.isEmailVerified;

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors when clearing session
    } finally {
      logout();
      onClose?.();
      router.push('/login');
    }
  };

  const workspaceItems: SidebarNavItem[] = isBuyer
    ? [
        { label: 'Overview', href: '/dashboard', iconName: 'dashboard', active: pathname === '/dashboard' },
        { label: 'RFQs', href: '/dashboard/rfqs', iconName: 'request_quote', active: pathname.startsWith('/dashboard/rfqs') },
        { label: 'Approvals', href: '/dashboard/approvals', iconName: 'approval_delegation', active: pathname.startsWith('/dashboard/approvals') },
        { label: 'Orders', href: '/dashboard/orders', iconName: 'receipt_long', active: pathname.startsWith('/dashboard/orders') || pathname.startsWith('/dashboard/contracts') },
        { label: 'Catalog', href: '/catalog', iconName: 'inventory_2', active: pathname.startsWith('/catalog') },
        { label: 'Suppliers', href: '/suppliers', iconName: 'factory', active: pathname.startsWith('/suppliers') },
        { label: 'Messages', href: '/dashboard/messages', iconName: 'chat_bubble', active: pathname.startsWith('/dashboard/messages') },
        { label: 'Disputes', href: '/dashboard/disputes', iconName: 'gavel', active: pathname.startsWith('/dashboard/disputes') },
      ]
    : [
        { label: 'Overview', href: '/dashboard', iconName: 'dashboard', active: pathname === '/dashboard' },
        { label: 'Catalog', href: '/dashboard/catalog', iconName: 'inventory_2', active: pathname.startsWith('/dashboard/catalog') },
        { label: 'Open RFQs', href: '/rfqs', iconName: 'request_quote', active: pathname.startsWith('/rfqs') },
        { label: 'Orders', href: '/dashboard/orders', iconName: 'receipt_long', active: pathname.startsWith('/dashboard/orders') || pathname.startsWith('/dashboard/contracts') },
        { label: 'Suppliers', href: '/suppliers', iconName: 'factory', active: pathname.startsWith('/suppliers') },
        { label: 'Messages', href: '/dashboard/messages', iconName: 'chat_bubble', active: pathname.startsWith('/dashboard/messages') },
        { label: 'Disputes', href: '/dashboard/disputes', iconName: 'gavel', active: pathname.startsWith('/dashboard/disputes') },
      ];

  const paymentsItems: SidebarNavItem[] = [
    { label: 'Wallet', href: '/dashboard/wallet', iconName: 'account_balance_wallet', active: pathname.startsWith('/dashboard/wallet') },
    { label: 'Transactions', href: '/dashboard/transactions', iconName: 'account_balance', active: pathname.startsWith('/dashboard/transactions') },
  ];

  const accountItems: SidebarNavItem[] = [
    { label: 'Organization & KYB', href: '/dashboard/settings/organization', iconName: 'corporate_fare', active: pathname === '/dashboard/settings/organization' || pathname === '/dashboard/settings' },
    { label: 'Team & Limits', href: '/dashboard/settings/team', iconName: 'group', active: pathname.startsWith('/dashboard/settings/team') },
    { label: 'Bank Accounts', href: '/dashboard/settings/bank-accounts', iconName: 'credit_card', active: pathname.startsWith('/dashboard/settings/bank-accounts') },
    ...(isBuyer
      ? [{ label: 'Company Billing', href: '/dashboard/settings/billing', iconName: 'receipt', active: pathname.startsWith('/dashboard/settings/billing') }]
      : []),
  ];

  const renderSidebarContent = (mobileDrawer: boolean) => (
    <div className="flex flex-col justify-between h-full py-5">
      <div className="flex flex-col gap-6">
        <div className="px-5 flex items-center justify-between gap-3 whitespace-nowrap">
          <Link href="/" onClick={onClose} className="inline-flex items-center gap-3">
            <BrandThemeLogo className="w-8 h-8 shrink-0" />
            <span
              className={cn(
                'font-headline text-headline-sm tracking-widest uppercase text-on-surface transition-opacity duration-state-change',
                mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
              )}
            >
              {BRAND.name}
            </span>
          </Link>
          {mobileDrawer && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close workspace navigation"
              className="w-8 h-8 rounded-full border border-outline flex items-center justify-center text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <nav aria-label="Workspace Navigation" className="flex flex-col gap-5 px-3">
          {/* Section 1: Workspace */}
          <div className="flex flex-col gap-1">
            <span
              className={cn(
                'font-label text-label-sm uppercase text-on-surface-muted px-3 py-1 whitespace-nowrap',
                mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
              )}
            >
              Workspace
            </span>
            {workspaceItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={item.label}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-sm whitespace-nowrap transition-colors duration-state-change',
                  item.active
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
                )}
              >
                <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                  {item.iconName}
                </span>
                <span
                  className={cn(
                    'font-label text-label-lg truncate',
                    mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
                  )}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>

          {/* Section 2: Payments & Activity */}
          <div className="flex flex-col gap-1 pt-3 border-t border-outline">
            <span
              className={cn(
                'font-label text-label-sm uppercase text-on-surface-muted px-3 py-1 whitespace-nowrap',
                mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
              )}
            >
              Payments &amp; Activity
            </span>
            {paymentsItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={item.label}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-sm whitespace-nowrap transition-colors duration-state-change',
                  item.active
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
                )}
              >
                <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                  {item.iconName}
                </span>
                <span
                  className={cn(
                    'font-label text-label-lg truncate',
                    mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
                  )}
                >
                  {item.label}
                </span>
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                onClose?.();
                openBasket(true);
              }}
              title="RFQ Basket"
              className="flex items-center gap-3 px-3 py-2.5 rounded-sm text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary whitespace-nowrap text-left w-full cursor-pointer transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                shopping_bag
              </span>
              <span
                className={cn(
                  'font-label text-label-lg flex-1 truncate',
                  mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
                )}
              >
                RFQ Basket
              </span>
              {basketCount > 0 && (
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded-full bg-coral text-on-coral tabular-nums font-label text-label-md',
                    mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
                  )}
                >
                  {basketCount}
                </span>
              )}
            </button>
          </div>

          {/* Section 3: Account */}
          <div className="flex flex-col gap-1 pt-3 border-t border-outline">
            <span
              className={cn(
                'font-label text-label-sm uppercase text-on-surface-muted px-3 py-1 whitespace-nowrap',
                mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
              )}
            >
              Account
            </span>
            {accountItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={item.label}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-sm whitespace-nowrap transition-colors duration-state-change',
                  item.active
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-secondary'
                )}
              >
                <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                  {item.iconName}
                </span>
                <span
                  className={cn(
                    'font-label text-label-lg truncate',
                    mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
                  )}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </div>

      {/* Bottom Org / KYB Card & Sign Out */}
      <div className="p-3 border-t border-outline flex flex-col gap-2">
        <div className="flex items-center gap-3 px-2 py-2 rounded-sm bg-surface-secondary whitespace-nowrap">
          <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="font-label text-label-md">{initials}</span>
          </div>
          <div
            className={cn(
              'flex flex-col min-w-0',
              mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
            )}
          >
            <span className="font-label text-label-md text-on-surface truncate">{displayName}</span>
            <span className="font-body text-body-sm text-on-surface-muted inline-flex items-center gap-1">
              <span
                className={cn(
                  'material-symbols-outlined text-[14px]',
                  isVerified ? 'text-jade' : 'text-saffron'
                )}
                aria-hidden="true"
              >
                {isVerified ? 'verified' : 'schedule'}
              </span>
              {isVerified ? 'KYB Verified' : 'Verify Account'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-sm text-coral-text hover:bg-coral-tint whitespace-nowrap w-full text-left cursor-pointer transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
            logout
          </span>
          <span
            className={cn(
              'font-label text-label-lg',
              mobileDrawer ? 'opacity-100' : 'opacity-0 group-hover/sidebar:opacity-100'
            )}
          >
            Sign Out
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-dark-surface/60" onClick={onClose} />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full bg-surface-elevated border-r border-outline overflow-y-auto">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <aside className="hidden lg:flex flex-col justify-between w-[76px] hover:w-[256px] group/sidebar shrink-0 bg-surface-elevated border-r border-outline h-screen sticky top-0 z-40 transition-[width] duration-state-change overflow-y-auto overflow-x-hidden">
        {renderSidebarContent(false)}
      </aside>
    </>
  );
};
