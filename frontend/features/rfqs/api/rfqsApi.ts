import { apiClient } from '@/lib/api/apiClient';
import type {
  CreateRfqPayload,
  QuoteComparisonMatrix,
  QuoteSubmissionPayload,
  RfqItem,
  RfqLineItemPayload,
  RfqSearchParams,
  RfqStatus,
} from '../types/rfq.types';

export const rfqsApi = {
  searchPublic: (params: RfqSearchParams = {}) =>
    apiClient
      .get<{ items: RfqItem[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(
        '/rfqs',
        { params },
      )
      .then((r) => r.data),

  getDetail: (slugOrId: string, orgId?: string | null) =>
    apiClient
      .get<RfqItem>(`/rfqs/${encodeURIComponent(slugOrId)}`, {
        params: orgId ? { orgId } : undefined,
      })
      .then((r) => r.data),

  listBuyerRfqs: () => apiClient.get<RfqItem[]>('/buyer/rfqs').then((r) => r.data),

  createBuyerRfq: (payload: CreateRfqPayload) =>
    apiClient.post<RfqItem>('/buyer/rfqs', payload).then((r) => r.data),

  parseCsvBoq: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient
      .post<{ lineItems: RfqLineItemPayload[] }>('/buyer/rfqs/parse-csv', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  updateStatus: (id: string, status: RfqStatus) =>
    apiClient.patch(`/buyer/rfqs/${id}/status`, { status }).then((r) => r.data),

  askClarification: (rfqId: string, question: string) =>
    apiClient.post(`/rfqs/${rfqId}/clarifications`, { question }).then((r) => r.data),

  answerClarification: (rfqId: string, cid: string, answer: string) =>
    apiClient.patch(`/buyer/rfqs/${rfqId}/clarifications/${cid}/answer`, { answer }).then((r) => r.data),
};

export const quotesApi = {
  submitQuote: (payload: QuoteSubmissionPayload) =>
    apiClient.post('/quotes', payload).then((r) => r.data),

  getMyQuoteForRfq: (rfqId: string) =>
    apiClient.get(`/quotes/rfq/${rfqId}/my`).then((r) => r.data),

  getMatrix: (rfqId: string) =>
    apiClient.get<QuoteComparisonMatrix>(`/buyer/rfqs/${rfqId}/compare`).then((r) => r.data),

  requestRevision: (rfqId: string, quoteId: string, revisionReason: string) =>
    apiClient
      .post(`/buyer/rfqs/${rfqId}/quotes/${quoteId}/request-revision`, { revisionReason })
      .then((r) => r.data),

  updateQuoteStatus: (rfqId: string, quoteId: string, status: 'SHORTLISTED' | 'REJECTED') =>
    apiClient
      .patch(`/buyer/rfqs/${rfqId}/quotes/${quoteId}/status`, { status })
      .then((r) => r.data),

  downloadProformaPdf: (quoteId: string) =>
    apiClient.get<Blob>(`/quotes/${quoteId}/proforma-pdf`, { responseType: 'blob' }).then((r) => r.data),
};
