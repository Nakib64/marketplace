import { adminApiClient } from './adminApiClient';
import type {
  AdminCatalogProduct,
  AdminDepositProof,
  AdminFlaggedQuote,
  AdminKybOrganization,
  AdminPoDisputeDossier,
  AdminRfqSummary,
  B2bAnalyticsSummary,
  KybStatus,
} from './adminB2bTypes';

export const adminKybApi = {
  getQueue: async (status?: KybStatus) => {
    const { data } = await adminApiClient.get<AdminKybOrganization[]>('/admin/kyb/queue', {
      params: status ? { status } : undefined,
    });
    return data;
  },
  verifyOrganization: async (orgId: string, approve: boolean, reason?: string) => {
    const { data } = await adminApiClient.patch(`/admin/kyb/organizations/${orgId}/verify`, { approve, reason });
    return data;
  },
  verifyDocument: async (docId: string, approve: boolean, reason?: string) => {
    const { data } = await adminApiClient.patch(`/admin/kyb/documents/${docId}/verify`, { approve, reason });
    return data;
  },
  verifyBankAccount: async (bankId: string, approve: boolean) => {
    const { data } = await adminApiClient.patch(`/admin/kyb/bank-accounts/${bankId}/verify`, { approve });
    return data;
  },
  fetchDocumentBlob: async (docId: string) => {
    const { data } = await adminApiClient.get<Blob>(`/kyb/documents/${docId}/file`, {
      responseType: 'blob',
    });
    return data;
  },
};

export const adminDepositProofsApi = {
  listPending: async () => {
    const { data } = await adminApiClient.get<AdminDepositProof[]>('/admin/deposit-proofs');
    return data;
  },
  verify: async (proofId: string) => {
    const { data } = await adminApiClient.patch(`/admin/deposit-proofs/${proofId}/verify`);
    return data;
  },
  reject: async (proofId: string, rejectionReason?: string) => {
    const { data } = await adminApiClient.patch(`/admin/deposit-proofs/${proofId}/reject`, { rejectionReason });
    return data;
  },
};

export const adminCatalogModApi = {
  listProducts: async (params?: { q?: string; activeOnly?: boolean }) => {
    const { data } = await adminApiClient.get<AdminCatalogProduct[]>('/admin/catalog/products', { params });
    return data;
  },
  toggleProduct: async (id: string, isActive: boolean, reason?: string) => {
    const { data } = await adminApiClient.patch(`/admin/catalog/products/${id}/toggle`, { isActive, reason });
    return data;
  },
  listRfqs: async (flaggedOnly = false) => {
    const { data } = await adminApiClient.get<{ rfqs: AdminRfqSummary[]; flaggedQuotes: AdminFlaggedQuote[] }>(
      '/admin/catalog/rfqs',
      { params: flaggedOnly ? { flaggedOnly: true } : undefined },
    );
    return data;
  },
  flagRfq: async (id: string, isFlagged: boolean, reason?: string) => {
    const { data } = await adminApiClient.patch(`/admin/catalog/rfqs/${id}/flag`, { isFlagged, reason });
    return data;
  },
};

export const adminPoDisputesApi = {
  getDisputedOrders: async () => {
    const { data } = await adminApiClient.get<AdminPoDisputeDossier[]>('/admin/disputes/orders');
    return data;
  },
  getDossier: async (poId: string) => {
    const { data } = await adminApiClient.get<AdminPoDisputeDossier>(`/admin/disputes/orders/${poId}`);
    return data;
  },
  resolve: async (
    poId: string,
    payload: { resolution: 'REFUND' | 'RELEASE' | 'SPLIT'; supplierPercent?: number; adminNotes?: string },
  ) => {
    const { data } = await adminApiClient.post(`/admin/disputes/orders/${poId}/resolve`, payload);
    return data;
  },
};

export async function fetchB2bAnalyticsSummary() {
  const { data } = await adminApiClient.get<B2bAnalyticsSummary>('/admin/analytics/b2b-summary');
  return data;
}
