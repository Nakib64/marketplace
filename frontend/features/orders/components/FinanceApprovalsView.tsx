'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { ordersApi } from '../api/ordersApi';
import { usePendingApprovals } from '../hooks/useOrders';

export function FinanceApprovalsView() {
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: approvals = [], isLoading } = usePendingApprovals(Boolean(activeOrgId));

  if (!activeOrgId) return <div className="max-w-4xl mx-auto py-8"><CreateOrganizationPrompt /></div>;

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
    <div className="max-w-5xl mx-auto py-8 px-4 md:px-8 space-y-6">
      <div className="border-b border-[#141413]/8 pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Corporate Governance</p>
        <h1 className="font-serif text-3xl font-medium text-[#141413]">Finance Approval Inbox</h1>
      </div>

      {isLoading ? (
        <div className="h-32 rounded-2xl bg-[#F4F3EF] animate-pulse" />
      ) : approvals.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#141413]/10 p-10 text-center text-xs text-[#63615B]">
          No Purchase Orders pending internal finance sign-off.
        </div>
      ) : (
        <div className="space-y-3">
          {approvals.map((po) => (
            <div key={po.id} className="rounded-2xl bg-white border border-[#141413]/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{po.poNumber}</Badge>
                  <Badge variant="warning" withDot>Over Officer Limit</Badge>
                </div>
                <p className="font-serif text-lg font-medium text-[#141413]">{po.supplierOrg?.tradeName || po.supplierOrg?.legalName}</p>
                <p className="text-xs text-[#63615B] tabular-figures">Order Value: ৳{Number(po.escrowAmount).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link href={`/orders/${po.id}`} className="rounded-full border border-[#141413]/15 px-4 py-2 text-xs font-medium">Inspect</Link>
                <Button size="sm" onClick={() => approve(po.id)} leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}>Approve Sign-Off</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
