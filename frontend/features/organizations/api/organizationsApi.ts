import { apiClient } from '@/lib/api/apiClient';
import type { OrgRole, OrgType } from '@/types/user';
import type {
  BankAccountItem,
  KybDocType,
  KybDocumentItem,
  OrganizationDetail,
  OrganizationMemberItem,
} from '../types/organization.types';

export const organizationsApi = {
  getCurrent: () => apiClient.get<OrganizationDetail>('/organizations/me').then((r) => r.data),

  create: (payload: { type: OrgType; legalName: string; tradeName?: string; city?: string }) =>
    apiClient.post<OrganizationDetail>('/organizations', payload).then((r) => r.data),

  update: (payload: Partial<OrganizationDetail>) =>
    apiClient.patch<OrganizationDetail>('/organizations/me', payload).then((r) => r.data),

  listMembers: () =>
    apiClient.get<OrganizationMemberItem[]>('/organizations/me/members').then((r) => r.data),

  inviteMember: (payload: { email: string; orgRole: OrgRole; approvalLimit?: number }) =>
    apiClient.post<OrganizationMemberItem>('/organizations/me/members', payload).then((r) => r.data),

  updateMember: (
    memberId: string,
    payload: { orgRole?: OrgRole; approvalLimit?: number | null; isActive?: boolean },
  ) => apiClient.patch(`/organizations/me/members/${memberId}`, payload).then((r) => r.data),

  listKybDocuments: () =>
    apiClient
      .get<{ organization: Pick<OrganizationDetail, 'id' | 'kybStatus' | 'kybRejectionReason'>; documents: KybDocumentItem[] }>(
        '/kyb/my-documents',
      )
      .then((r) => r.data),

  uploadDocumentFile: async (file: File) => {
    const form = new FormData();
    form.append('file', file);
    const res = await apiClient.post<{ url: string }>('/upload/document?folder=kyb', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  submitKybDocument: (payload: {
    docType: KybDocType;
    title: string;
    fileUrl: string;
    documentNumber?: string;
  }) => apiClient.post<KybDocumentItem>('/kyb/documents', payload).then((r) => r.data),

  fetchKybDocumentBlob: (id: string) =>
    apiClient.get<Blob>(`/kyb/documents/${id}/file`, { responseType: 'blob' }).then((r) => r.data),

  deleteKybDocument: (id: string) => apiClient.delete(`/kyb/documents/${id}`).then((r) => r.data),

  listBankAccounts: () =>
    apiClient.get<BankAccountItem[]>('/organizations/me/bank-accounts').then((r) => r.data),

  addBankAccount: (payload: Omit<BankAccountItem, 'id' | 'isVerified'>) =>
    apiClient.post<BankAccountItem>('/organizations/me/bank-accounts', payload).then((r) => r.data),

  setDefaultBankAccount: (id: string) =>
    apiClient.patch(`/organizations/me/bank-accounts/${id}/default`).then((r) => r.data),

  deleteBankAccount: (id: string) =>
    apiClient.delete(`/organizations/me/bank-accounts/${id}`).then((r) => r.data),
};
