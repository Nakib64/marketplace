'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  Package,
  Plus,
  Receipt,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { ordersApi } from '@/features/orders/api/ordersApi';
import { productsApi } from '@/features/products/api/productsApi';
import { rfqsApi } from '@/features/rfqs/api/rfqsApi';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';

export function UnifiedDashboardView() {
  const user = useAuthStore((s) => s.user);
  const activeMembership = useAuthStore((s) => s.getActiveMembership());
  const getAccountType = useAuthStore((s) => s.getAccountType);
  const accountType = getAccountType();
  const isBuyer = accountType === 'BUYER';
  const showBuyerSection = accountType === 'BUYER' || accountType === 'BOTH';
  const showSupplierSection = accountType === 'SUPPLIER' || accountType === 'BOTH';

  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ['dashboard-orders'],
    queryFn: () => ordersApi.listOrders(),
  });

  const { data: wallet, isLoading: loadingWallet } = useQuery({
    queryKey: ['dashboard-wallet'],
    queryFn: () => ordersApi.getOrgWallet(),
  });

  const { data: buyerRfqs = [], isLoading: loadingBuyerRfqs } = useQuery({
    queryKey: ['dashboard-buyer-rfqs'],
    queryFn: () => rfqsApi.listBuyerRfqs(),
    enabled: showBuyerSection,
  });

  const { data: approvals = [], isLoading: loadingApprovals } = useQuery({
    queryKey: ['dashboard-approvals'],
    queryFn: () => ordersApi.listApprovals(),
    enabled: showBuyerSection,
  });

  const { data: supplierProducts = [], isLoading: loadingSupplierProducts } = useQuery({
    queryKey: ['dashboard-supplier-products'],
    queryFn: () => productsApi.listSupplierProducts(),
    enabled: showSupplierSection,
  });

  const { data: publicRfqs, isLoading: loadingPublicRfqs } = useQuery({
    queryKey: ['dashboard-open-rfqs'],
    queryFn: () => rfqsApi.searchPublic({ limit: 4 }),
    enabled: showSupplierSection,
  });

  const orgName =
    activeMembership?.orgName ||
    user?.clientProfile?.companyName ||
    user?.email?.split('@')[0] ||
    'Procurement Workspace';

  const activeOrdersCount = orders.filter(
    (o) => !['COMPLETED', 'REFUNDED'].includes(o.status),
  ).length;
  const totalEscrowUsd = orders.reduce((acc, o) => acc + Number(o.escrowAmount || 0), 0);
  const walletUsd = Number(wallet?.walletBalance || 0);

  return (
    <div className="min-h-screen bg-surface py-8 px-4 md:px-8">
      <div className="max-w-[1360px] mx-auto flex flex-col gap-8">
        {/* Header Hero */}
        <section className="rounded-md border border-outline bg-surface-elevated p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-secondary border border-outline text-xs font-label text-primary uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {accountType === 'BOTH'
                  ? 'Buyer & Supplier Trade Desk'
                  : isBuyer
                    ? 'Corporate Buyer Desk'
                    : 'Verified Supplier Mill Desk'}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface">{orgName}</h1>
            <p className="font-body text-body-md text-on-surface-muted max-w-2xl">
              {isBuyer
                ? 'Issue multi-line BOQ tenders, review normalized supplier quotes, lock USD Stripe or ACH escrow, and verify warehouse GRNs.'
                : 'Publish tiered MOQ industrial SKUs, bid on verified corporate RFQs, manage shipments, and settle payouts in USD.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {showBuyerSection && (
              <Link
                href="/dashboard/rfqs/new"
                className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-hover transition-colors"
              >
                <Plus className="w-4 h-4" /> Post BOQ RFQ
              </Link>
            )}
            {showSupplierSection && (
              <Link
                href="/dashboard/catalog/new"
                className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-hover transition-colors"
              >
                <Plus className="w-4 h-4" /> Publish SKU
              </Link>
            )}
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-2 rounded-full border border-outline-strong bg-surface px-5 py-3 font-label text-label-md text-on-surface hover:border-primary transition-colors"
            >
              <Receipt className="w-4 h-4" /> View Orders
            </Link>
          </div>
        </section>

        {/* 4-Card KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/dashboard/orders"
            className="rounded-md border border-outline bg-surface-elevated p-5 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-muted mb-3">
              <span className="font-label text-label-sm uppercase">Active Purchase Orders</span>
              <Receipt className="w-4 h-4 text-primary" />
            </div>
            {loadingOrders ? (
              <div className="h-8 w-20 rounded bg-surface-secondary animate-pulse" />
            ) : (
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {activeOrdersCount}
              </p>
            )}
            <p className="font-body text-body-sm text-on-surface-muted mt-1">
              {formatCurrency(totalEscrowUsd)} cumulative PO volume
            </p>
          </Link>

          <Link
            href={showBuyerSection ? '/dashboard/rfqs' : '/dashboard/catalog/manage'}
            className="rounded-md border border-outline bg-surface-elevated p-5 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-muted mb-3">
              <span className="font-label text-label-sm uppercase">
                {showBuyerSection ? 'Organization RFQs' : 'Published Catalog SKUs'}
              </span>
              {showBuyerSection ? (
                <FileSpreadsheet className="w-4 h-4 text-primary" />
              ) : (
                <Package className="w-4 h-4 text-primary" />
              )}
            </div>
            {(showBuyerSection ? loadingBuyerRfqs : loadingSupplierProducts) ? (
              <div className="h-8 w-20 rounded bg-surface-secondary animate-pulse" />
            ) : (
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {showBuyerSection ? buyerRfqs.length : supplierProducts.length}
              </p>
            )}
            <p className="font-body text-body-sm text-on-surface-muted mt-1">
              {showBuyerSection ? 'Multi-line tenders in pipeline' : 'Active USD MOQ price brackets'}
            </p>
          </Link>

          <Link
            href={showBuyerSection ? '/dashboard/approvals' : '/dashboard/open-rfqs'}
            className="rounded-md border border-outline bg-surface-elevated p-5 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-muted mb-3">
              <span className="font-label text-label-sm uppercase">
                {showBuyerSection ? 'Pending Approvals' : 'Open Market RFQs'}
              </span>
              <ClipboardCheck className="w-4 h-4 text-coral-text" />
            </div>
            {(showBuyerSection ? loadingApprovals : loadingPublicRfqs) ? (
              <div className="h-8 w-20 rounded bg-surface-secondary animate-pulse" />
            ) : (
              <p className="font-headline text-headline-md text-on-surface tabular-nums">
                {showBuyerSection ? approvals.length : publicRfqs?.pagination?.total || 0}
              </p>
            )}
            <p className="font-body text-body-sm text-on-surface-muted mt-1">
              {showBuyerSection ? 'Orders awaiting finance sign-off' : 'Active tenders open for sealed quotes'}
            </p>
          </Link>

          <Link
            href="/dashboard/wallet"
            className="rounded-md border border-outline bg-surface-elevated p-5 hover:border-primary transition-colors"
          >
            <div className="flex items-center justify-between text-on-surface-muted mb-3">
              <span className="font-label text-label-sm uppercase">Org Wallet Balance</span>
              <Wallet className="w-4 h-4 text-jade-text" />
            </div>
            {loadingWallet ? (
              <div className="h-8 w-28 rounded bg-surface-secondary animate-pulse" />
            ) : (
              <p className="font-headline text-headline-md text-jade-text tabular-nums">
                {formatCurrency(walletUsd)} USD
              </p>
            )}
            <p className="font-body text-body-sm text-on-surface-muted mt-1">
              {activeMembership?.kybStatus === 'VERIFIED'
                ? 'KYB Verified · Stripe & ACH enabled'
                : 'Complete KYB in Settings'}
            </p>
          </Link>
        </section>

        {/* Recent Purchase Orders + Active Tenders */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-md border border-outline bg-surface-elevated p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Recent Purchase Orders
              </h2>
              <Link
                href="/dashboard/orders"
                className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
              >
                All Orders <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loadingOrders ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-14 rounded-sm bg-surface-secondary animate-pulse" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-outline rounded-sm">
                <p className="font-body text-body-md text-on-surface-muted">
                  No active Purchase Orders yet.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-outline">
                {orders.slice(0, 5).map((po) => (
                  <Link
                    key={po.id}
                    href={`/dashboard/orders/${po.id}`}
                    className="py-3.5 flex items-center justify-between gap-4 hover:bg-surface-secondary/60 px-2 rounded-sm transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-title text-title-sm text-on-surface">{po.poNumber}</p>
                      <p className="font-body text-body-sm text-on-surface-muted truncate">
                        {po.supplierOrg?.tradeName || po.supplierOrg?.legalName || po.deliveryCity} ·{' '}
                        {formatDate(po.createdAt)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-label text-label-md text-on-surface tabular-nums">
                        {formatCurrency(po.escrowAmount)}
                      </p>
                      <span className="inline-block font-label text-label-sm text-primary uppercase">
                        {po.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-md border border-outline bg-surface-elevated p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">
                {showBuyerSection ? 'Recent Buyer RFQs' : 'Open RFQ Opportunities'}
              </h2>
              <Link
                href={showBuyerSection ? '/dashboard/rfqs' : '/dashboard/open-rfqs'}
                className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:underline"
              >
                Browse <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {(showBuyerSection ? loadingBuyerRfqs : loadingPublicRfqs) ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-16 rounded-sm bg-surface-secondary animate-pulse" />
                ))}
              </div>
            ) : (showBuyerSection ? buyerRfqs : publicRfqs?.items || []).length === 0 ? (
              <div className="py-10 text-center border border-dashed border-outline rounded-sm">
                <p className="font-body text-body-md text-on-surface-muted">
                  No tenders found in this workspace yet.
                </p>
              </div>
            ) : (
              (showBuyerSection ? buyerRfqs : publicRfqs?.items || []).slice(0, 4).map((rfq) => (
                <Link
                  key={rfq.id}
                  href={
                    showBuyerSection
                      ? `/dashboard/rfqs/${rfq.id}/quotes`
                      : `/dashboard/open-rfqs/${rfq.slug || rfq.id}`
                  }
                  className="p-3.5 rounded-sm border border-outline hover:border-primary transition-colors flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-title text-title-sm text-on-surface truncate">{rfq.title}</p>
                    <p className="font-body text-body-sm text-on-surface-muted">
                      {rfq.rfqNumber} · {rfq.deliveryCity}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-label text-jade-text shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {rfq.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
