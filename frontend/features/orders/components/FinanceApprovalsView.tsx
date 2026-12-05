'use client';

import React from 'react';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { ordersApi } from '../api/ordersApi';
import { usePendingApprovals } from '../hooks/useOrders';

export function FinanceApprovalsView() {
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: approvals = [], isLoading } = usePendingApprovals(Boolean(activeOrgId));

  if (!activeOrgId) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }

  const approve = async (poId: string) => {
    try {
      await ordersApi.approveOrder(poId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orders', 'approvals'] }),
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] }),
      ]);
      toast.success('Purchase Order signed off and unlocked for escrow funding.');
    } catch {
      toast.error('Requires Finance Approver or Org Owner role.');
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-outline">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm uppercase text-coral-text">
            CORPORATE TREASURY GOVERNANCE
          </p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Finance Approval Inbox
          </h1>
          <p className="font-body text-body-md text-on-surface-muted max-w-2xl">
            Purchase Orders exceeding individual procurement officer limits require CFO or Finance Controller sign-off before escrow funding.
          </p>
        </div>
        <Link
          href="/dashboard/settings/team"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-outline bg-surface-elevated text-on-surface hover:border-outline-strong transition-colors duration-state-change shrink-0 w-fit"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">tune</span>
          <span className="font-label text-label-lg">Manage Officer Limits</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-28 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
      ) : approvals.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center font-body text-body-md text-on-surface-muted">
          No Purchase Orders pending internal finance sign-off.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {approvals.map((po) => (
            <article
              key={po.id}
              className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col lg:flex-row lg:items-center justify-between gap-6"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-label text-label-md px-2.5 py-1 rounded-sm bg-surface-secondary border border-outline text-on-surface tabular-nums">
                    {po.poNumber}
                  </span>
                  <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-coral-tint text-coral-text">
                    Over Officer Limit
                  </span>
                  <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-surface-secondary text-on-surface-muted">
                    {po.incoterms} · {po.deliveryCity}
                  </span>
                </div>
                <h2 className="font-title text-title-lg text-on-surface">
                  {po.supplierOrg?.tradeName || po.supplierOrg?.legalName}
                </h2>
                <div className="flex flex-wrap items-center gap-5 text-on-surface-muted">
                  <span className="font-body text-body-sm tabular-nums">
                    Created: {new Date(po.createdAt).toLocaleDateString()}
                  </span>
                  <span className="font-body text-body-sm">
                    Ship To: {po.deliveryCity}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
                <div className="flex flex-col sm:text-right">
                  <span className="font-label text-label-sm uppercase text-on-surface-muted">
                    TOTAL ESCROW VALUE
                  </span>
                  <span className="font-headline text-headline-md text-on-surface tabular-nums">
                    ${Number(po.escrowAmount).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/dashboard/orders/${po.id}`}
                    className="rounded-full border border-outline bg-surface-elevated px-4 py-2.5 font-label text-label-md text-on-surface hover:border-outline-strong transition-colors duration-state-change"
                  >
                    Inspect
                  </Link>
                  <Button
                    onClick={() => approve(po.id)}
                    leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">verified_user</span>}
                  >
                    Approve Sign-Off
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
