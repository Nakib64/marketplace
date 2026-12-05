import { adminApiClient } from './adminApiClient';

export interface AdminSubscriptionPlan {
  id: string;
  slug: 'FREE' | 'VERIFIED_PRO' | 'ENTERPRISE';
  name: string;
  monthlyPrice: number | string;
  annualPrice: number | string;
  maxPublishedSkus: number;
  featuredSlotQuota: number;
  commissionDiscountBps: number;
  rfqMonthlyBidQuota: number;
  isActive: boolean;
}

export interface AdminOrgSubscription {
  id: string;
  organizationId: string;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  status: string;
  currentPeriodEnd: string;
  invoiceNumber?: string | null;
  organization: { id: string; legalName: string; tradeName?: string | null; kybStatus: string };
  plan: AdminSubscriptionPlan;
}

export interface GovernanceActionItem {
  id: string;
  actionType: string;
  targetType: string;
  targetId: string;
  amount?: number | string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reason?: string | null;
  createdAt: string;
  makerAdmin: { id: string; name: string; email: string; role: string };
  checkerAdmin?: { id: string; name: string; email: string; role: string } | null;
}

export const adminSubscriptionsApi = {
  listPlans: () => adminApiClient.get<AdminSubscriptionPlan[]>('/admin/subscriptions/plans').then((r) => r.data),
  updatePlan: (slug: string, patch: Partial<AdminSubscriptionPlan>) =>
    adminApiClient.patch(`/admin/subscriptions/plans/${slug}`, patch).then((r) => r.data),
  listOrgSubscriptions: () =>
    adminApiClient.get<AdminOrgSubscription[]>('/admin/subscriptions/organizations').then((r) => r.data),
};

export const adminGovernanceApi = {
  listRequests: (status?: string) =>
    adminApiClient.get<GovernanceActionItem[]>('/admin/governance/action-requests', { params: status ? { status } : undefined }).then((r) => r.data),
  approveRequest: (id: string, reason?: string) =>
    adminApiClient.post(`/admin/governance/action-requests/${id}/approve`, { reason }).then((r) => r.data),
  rejectRequest: (id: string, reason?: string) =>
    adminApiClient.post(`/admin/governance/action-requests/${id}/reject`, { reason }).then((r) => r.data),
  verifyAuditChain: () =>
    adminApiClient.get<{ valid: boolean; checkedCount: number; brokenLogId?: string; latestHash?: string }>('/admin/governance/audit-chain/verify').then((r) => r.data),
  getCollusionRadar: () =>
    adminApiClient.get<{ collusionAlerts: Array<{ poId: string; poNumber: string; reason: string }>; overdueDispatchedCount: number }>('/admin/governance/collusion-radar').then((r) => r.data),
};

export interface B2bPolicyConfig {
  commissionTiers: Array<{ maxAmount: number | null; ratePercent: number }>;
  sslcommerzMaxLimit: number;
  milestoneAdvancePercent: number;
  milestoneDispatchPercent: number;
  milestoneGrnPercent: number;
  highValuePayoutThreshold: number;
  escrowBankName: string;
  escrowBankBranch: string;
  escrowBankAccountName: string;
  escrowBankAccountNumber: string;
  escrowBankRoutingNumber: string;
  requireKybBeforePayout: boolean;
  disputeWindowDays: number;
}

export const adminB2bPolicyApi = {
  get: () => adminApiClient.get<B2bPolicyConfig>('/admin/settings/b2b-policy').then((r) => r.data),
  update: (payload: B2bPolicyConfig) =>
    adminApiClient.patch<B2bPolicyConfig>('/admin/settings/b2b-policy', payload).then((r) => r.data),
};
