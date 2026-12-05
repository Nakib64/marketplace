'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAdminAuthStore } from '@/stores/useAdminAuthStore';
import { adminAuthApi } from '@/lib/api/adminApi';
import { toast } from 'sonner';
import {
  LayoutDashboard,
  WalletCards,
  Scale,
  Users,
  Sliders,
  History,
  FolderTree,
  Tag,
  Briefcase,
  Globe,
  ChevronDown,
  ChevronRight,
  UserCheck,
  Building,
  Terminal,
  Paintbrush,
  Brain,
  AlertTriangle,
  Layers,
  Sparkles,
  BarChart3,
  MessageSquare,
  BadgeCheck,
  TrendingUp,
  FileText,
  Settings,
  ShieldCheck,
  FileCheck,
  Bell,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';


interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  baseHref: string;
  items: Array<{
    label: string;
    href: string;
    icon?: React.ComponentType<{ className?: string }>;
    badge?: string;
  }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'analytics',
    label: 'Analytics & Insights',
    icon: TrendingUp,
    baseHref: '/analytics',
    items: [
      { label: 'Executive Radar', href: '/analytics', icon: TrendingUp },
      { label: 'Freelancers', href: '/analytics/freelancers', icon: Users },
      { label: 'Clients & Spend', href: '/analytics/clients', icon: Building },
      { label: 'Cash Flow & Vault', href: '/analytics/cash-flow', icon: WalletCards },
      { label: 'Job Postings', href: '/analytics/jobs', icon: Briefcase },
      { label: 'Proposals & Bids', href: '/analytics/proposals', icon: FileText },
    ],
  },
  {
    id: 'users',
    label: 'User Governance',
    icon: Users,
    baseHref: '/users',
    items: [
      { label: 'All Accounts', href: '/users', icon: Users },
      { label: 'Freelancers', href: '/users/freelancers', icon: UserCheck },

      { label: 'Clients & Buyers', href: '/users/clients', icon: Building },
      { label: 'KYB Compliance Queue', href: '/users/kyb', icon: ShieldCheck },
    ],
  },
  {
    id: 'jobs',
    label: 'Catalog & Sourcing',
    icon: Briefcase,
    baseHref: '/jobs',
    items: [
      { label: 'Product Catalog SKUs', href: '/catalog', icon: Layers },
      { label: 'B2B RFQs & Quotes', href: '/rfqs', icon: FileText },
      { label: 'All Inspection Scopes', href: '/jobs', icon: Briefcase },
      { label: 'Packaging & Corrugated', href: '/jobs/packaging', icon: Layers },
      { label: 'Textiles & RMG Trim', href: '/jobs/textiles', icon: Tag },
      { label: 'Industrial Hardware', href: '/jobs/hardware', icon: Sliders },
      { label: 'Flagged & Reports', href: '/jobs/flagged', icon: AlertTriangle },
    ],
  },
  {
    id: 'categories',
    label: 'Categories',
    icon: FolderTree,
    baseHref: '/categories',
    items: [
      { label: 'Taxonomy Tree', href: '/categories', icon: FolderTree },
      { label: 'Primary Categories', href: '/categories/main', icon: Layers },
      { label: 'Subcategories', href: '/categories/subcategories', icon: ChevronRight },
    ],
  },
  {
    id: 'skills',
    label: 'Compliance Specs',
    icon: Tag,
    baseHref: '/skills',
    items: [
      { label: 'All Industrial Specs', href: '/skills', icon: Tag },
      { label: 'Packaging & CAD', href: '/skills/packaging', icon: Layers },
      { label: 'Textiles & OEKO-TEX', href: '/skills/textiles', icon: BadgeCheck },
      { label: 'QA & ISO Compliance', href: '/skills/compliance', icon: ShieldCheck },
      { label: 'Logistics & ERP', href: '/skills/logistics', icon: BarChart3 },
    ],
  },
  {
    id: 'cms',
    label: 'Homepage CMS',
    icon: Globe,
    baseHref: '/cms',
    items: [
      { label: 'CMS Overview', href: '/cms', icon: Globe },
      { label: 'Hero & Showcase', href: '/cms/hero', icon: Sparkles },
      { label: 'Platform Metrics', href: '/cms/metrics', icon: BarChart3 },
      { label: 'Customer Stories', href: '/cms/testimonials', icon: MessageSquare },
      { label: 'Trusted Brands', href: '/cms/brands', icon: BadgeCheck },
      { label: 'Bottom CTAs', href: '/cms/cta', icon: Layers },
    ],
  },
  {
    id: 'finance',
    label: 'Finance & Risk',
    icon: WalletCards,
    baseHref: '/payouts',
    items: [
      { label: 'Payouts & Vault', href: '/payouts', icon: WalletCards },
      { label: 'Bank Deposit Proofs', href: '/orders/deposit-proofs', icon: FileCheck },
      { label: 'Dispute Arbitration', href: '/disputes', icon: Scale },
    ],
  },
  {
    id: 'settings',
    label: 'Enterprise Settings',
    icon: Settings,
    baseHref: '/settings',
    items: [
      { label: 'General & Circuit Breakers', href: '/settings', icon: Sliders },
      { label: 'Security & Access (SSO/MFA)', href: '/settings/security', icon: ShieldCheck },
      { label: 'Escrow & Gateways', href: '/settings/billing', icon: WalletCards },
      { label: 'KYC & Compliance', href: '/settings/compliance', icon: FileCheck },
      { label: 'Supplier Plans & Quotas', href: '/settings/subscriptions', icon: Layers },
      { label: 'Governance & 4-Eyes', href: '/settings/governance', icon: ShieldCheck },
      { label: 'Webhooks & Alerts', href: '/settings/notifications', icon: Bell },
    ],
  },
  {
    id: 'audit',
    label: 'Platform Audit',
    icon: History,
    baseHref: '/audit',
    items: [
      { label: 'Audit Trail & Logs', href: '/audit', icon: History },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  // Track which dropdowns are open
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    NAV_GROUPS.forEach((g) => {
      if (
        pathname.startsWith(g.baseHref) ||
        (g.id === 'finance' && (pathname.startsWith('/disputes') || pathname.startsWith('/orders'))) ||
        (g.id === 'jobs' && (pathname.startsWith('/catalog') || pathname.startsWith('/rfqs'))) ||
        (g.id === 'audit' && pathname.startsWith('/audit')) ||
        (g.id === 'settings' && pathname.startsWith('/settings'))
      ) {
        initial[g.id] = true;
      }
    });
    return initial;
  });

  // Automatically expand group when navigating to it
  useEffect(() => {
    NAV_GROUPS.forEach((g) => {
      const isCurrentGroup =
        pathname.startsWith(g.baseHref) ||
        (g.id === 'finance' && (pathname.startsWith('/disputes') || pathname.startsWith('/orders'))) ||
        (g.id === 'jobs' && (pathname.startsWith('/catalog') || pathname.startsWith('/rfqs'))) ||
        (g.id === 'audit' && pathname.startsWith('/audit')) ||
        (g.id === 'settings' && pathname.startsWith('/settings'));
      if (isCurrentGroup) {
        setOpenGroups((prev) => ({ ...prev, [g.id]: true }));
      }
    });
  }, [pathname]);

  const [isHovered, setIsHovered] = useState(false);

  const router = useRouter();
  const { admin, logout } = useAdminAuthStore();

  const handleLogout = async () => {
    try {
      await adminAuthApi.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      logout();
      toast.success('Admin session ended securely');
      router.replace('/login');
    }
  };

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'flex-shrink-0 border-r border-dark-outline bg-dark-surface text-on-dark-surface flex flex-col justify-between select-none transition-all duration-150 ease-out z-30 h-full',
        isHovered ? 'w-[280px]' : 'w-[76px]'
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          'h-16 border-b border-dark-outline flex items-center shrink-0 transition-all duration-150',
          isHovered ? 'px-5 gap-3' : 'px-0 justify-center'
        )}
      >
        <div className="w-8 h-8 rounded-[8px] bg-primary flex items-center justify-center shrink-0">
          <svg width="18" height="18" viewBox="0 0 30 30" fill="none" aria-hidden="true">
            <path d="M8 21V9L15 16L22 9V21" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="15" cy="21" r="2" fill="#E85D3F" />
          </svg>
        </div>
        <div
          className={cn(
            'overflow-hidden transition-all duration-150 whitespace-nowrap min-w-0',
            isHovered ? 'opacity-100 max-w-[200px]' : 'opacity-0 max-w-0 pointer-events-none'
          )}
        >
          <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface leading-tight block truncate">
            MERIDIAN OPS
          </span>
          <span className="font-label text-label-sm text-on-dark-muted block truncate">
            Admin Command Center
          </span>
        </div>
      </div>

      {/* Navigation List (Scrollable) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <nav className={cn('space-y-1.5 transition-all duration-150', isHovered ? 'p-3' : 'p-2.5')}>
          {/* Dashboard Direct Link */}
          <Link
            href="/dashboard"
            title={!isHovered ? 'Executive Dashboard' : undefined}
            className={cn(
              'flex items-center rounded-sm font-label text-label-md transition-colors duration-150 cursor-pointer',
              isHovered ? 'gap-3 px-3 py-2.5 justify-start' : 'px-0 py-2.5 justify-center',
              pathname === '/dashboard'
                ? 'bg-primary text-on-primary'
                : 'text-on-dark-muted hover:text-on-dark-surface hover:bg-dark-surface-elevated'
            )}
          >
            <LayoutDashboard className={cn('h-4.5 w-4.5 shrink-0', pathname === '/dashboard' ? 'text-on-primary' : 'text-on-dark-muted')} />
            <span
              className={cn(
                'overflow-hidden whitespace-nowrap transition-all duration-150 truncate',
                isHovered ? 'opacity-100 max-w-[200px]' : 'opacity-0 max-w-0 pointer-events-none'
              )}
            >
              Executive Dashboard
            </span>
          </Link>

          {/* Section Divider */}
          <div
            className={cn(
              'overflow-hidden transition-all duration-150 whitespace-nowrap',
              isHovered ? 'pt-3 pb-1 px-3 opacity-100 max-h-10' : 'opacity-0 max-h-0 pointer-events-none'
            )}
          >
            <span className="font-label text-label-sm uppercase text-on-dark-muted">
              Platform Governance
            </span>
          </div>

          {!isHovered && <hr className="my-2 border-dark-outline" />}

          {/* Group Dropdowns */}
          {NAV_GROUPS.map((group) => {
            const GroupIcon = group.icon;
            const isOpen = openGroups[group.id] ?? false;
            const isGroupActive =
              pathname.startsWith(group.baseHref) ||
              (group.id === 'finance' && (pathname.startsWith('/disputes') || pathname.startsWith('/orders'))) ||
              (group.id === 'jobs' && (pathname.startsWith('/catalog') || pathname.startsWith('/rfqs'))) ||
              (group.id === 'system' && pathname.startsWith('/audit'));

            return (
              <div key={group.id} className="space-y-1">
                {/* Accordion Trigger */}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  title={!isHovered ? group.label : undefined}
                  className={cn(
                    'w-full flex items-center rounded-sm font-label text-label-md transition-colors duration-150 cursor-pointer',
                    isHovered ? 'justify-between px-3 py-2.5' : 'justify-center px-0 py-2.5',
                    isGroupActive
                      ? 'bg-dark-surface-elevated text-on-dark-surface'
                      : 'text-on-dark-muted hover:text-on-dark-surface hover:bg-dark-surface-elevated'
                  )}
                >
                  <div className={cn('flex items-center min-w-0', isHovered ? 'gap-3' : 'justify-center')}>
                    <GroupIcon className={cn('h-4.5 w-4.5 shrink-0', isGroupActive ? 'text-primary' : 'text-on-dark-muted')} />
                    <span
                      className={cn(
                        'overflow-hidden whitespace-nowrap transition-all duration-150 truncate text-left',
                        isHovered ? 'opacity-100 max-w-[180px]' : 'opacity-0 max-w-0 pointer-events-none'
                      )}
                    >
                      {group.label}
                    </span>
                  </div>
                  <div
                    className={cn(
                      'overflow-hidden transition-all duration-150 shrink-0',
                      isHovered ? 'opacity-100 max-w-[30px]' : 'opacity-0 max-w-0 pointer-events-none'
                    )}
                  >
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-on-dark-muted" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-on-dark-muted" />
                    )}
                  </div>
                </button>

                {/* Submenu Items */}
                <div
                  className={cn(
                    'overflow-hidden transition-all duration-150 border-l ml-4',
                    isHovered && isOpen
                      ? 'max-h-96 opacity-100 pl-3 pr-1 py-1 space-y-1 border-dark-outline'
                      : 'max-h-0 opacity-0 py-0 pl-0 pr-0 border-transparent pointer-events-none'
                  )}
                >
                  {group.items.map((subItem) => {
                    const SubIcon = subItem.icon;
                    const isSubActive = pathname === subItem.href;

                    return (
                      <Link
                        key={subItem.href}
                        href={subItem.href}
                        className={cn(
                          'flex items-center justify-between px-3 py-2 rounded-sm font-label text-label-md transition-colors duration-150 cursor-pointer',
                          isSubActive
                            ? 'bg-primary text-on-primary'
                            : 'text-on-dark-muted hover:text-on-dark-surface hover:bg-dark-surface-elevated'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {SubIcon && <SubIcon className={cn('h-3.5 w-3.5 shrink-0', isSubActive ? 'text-on-primary' : 'text-on-dark-muted')} />}
                          <span className="truncate">{subItem.label}</span>
                        </div>
                        {subItem.badge && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-dark-surface border border-dark-outline shrink-0">
                            {subItem.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Admin Profile & Logout Footer */}
      <div className="p-3 border-t border-dark-outline shrink-0 bg-dark-surface">
        <div
          className={cn(
            'flex items-center transition-all duration-150',
            isHovered ? 'justify-between gap-3 px-1' : 'flex-col gap-2 justify-center'
          )}
        >
          {/* Profile Badge */}
          <div
            title={!isHovered ? (admin?.name || 'Administrator') : undefined}
            className={cn('flex items-center min-w-0', isHovered ? 'gap-2.5 flex-1' : 'justify-center')}
          >
            <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-on-primary font-label text-label-md shrink-0">
              {admin?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div
              className={cn(
                'flex flex-col min-w-0 overflow-hidden transition-all duration-150',
                isHovered ? 'opacity-100 max-w-[140px]' : 'opacity-0 max-w-0 pointer-events-none'
              )}
            >
              <span className="font-title text-title-md text-on-dark-surface truncate leading-tight">
                {admin?.name || 'Administrator'}
              </span>
              <span className="font-label text-label-sm text-coral truncate">
                {admin?.role || 'SUPER_ADMIN'}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            title="Terminate Admin Session"
            className={cn(
              'rounded-full text-on-dark-muted hover:text-coral hover:bg-dark-surface-elevated transition-colors duration-150 cursor-pointer flex items-center justify-center shrink-0',
              isHovered ? 'p-2 px-3 gap-1.5 border border-dark-outline' : 'p-2'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span
              className={cn(
                'font-label text-label-md transition-all duration-150 overflow-hidden whitespace-nowrap',
                isHovered ? 'opacity-100 max-w-[60px]' : 'opacity-0 max-w-0 pointer-events-none'
              )}
            >
              Logout
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
}

