import { apiClient } from '@/lib/api/apiClient';
import type { OrgWalletLedger, PurchaseOrderItem, WithdrawalMethod } from '../types/order.types';

export const ordersApi = {
  listOrders: () => apiClient.get<PurchaseOrderItem[]>('/orders').then((r) => r.data),

  getEscrowBank: () =>
    apiClient
      .get<{ bankName: string; branch: string; accountName: string; accountNumber: string; routingNumber: string }>(
        '/orders/escrow-bank',
      )
      .then((r) => r.data),

  listApprovals: () => apiClient.get<PurchaseOrderItem[]>('/orders/approvals').then((r) => r.data),

  getDetail: (id: string) => apiClient.get<PurchaseOrderItem>(`/orders/${id}`).then((r) => r.data),

  createFromQuote: (quoteId: string) =>
    apiClient.post<PurchaseOrderItem>('/orders/from-quote', { quoteId }).then((r) => r.data),

  createDirectOrder: (payload: {
    productId: string;
    quantity: number;
    deliveryCity: string;
    deliveryAddress: string;
  }) => apiClient.post<PurchaseOrderItem>('/orders/direct', payload).then((r) => r.data),

  approveOrder: (poId: string) =>
    apiClient.post<PurchaseOrderItem>(`/orders/${poId}/approve`).then((r) => r.data),

  initiateStripe: (poId: string) =>
    apiClient.post<{ gatewayUrl: string; tranId: string; sessionId: string }>(`/orders/${poId}/pay/stripe`).then((r) => r.data),

  submitDepositProof: (
    poId: string,
    payload: { bankName: string; transactionRef: string; transferDate: string; amount: number; slipUrl: string },
  ) => apiClient.post(`/orders/${poId}/deposit-proof`, payload).then((r) => r.data),

  startProduction: (poId: string) => apiClient.post(`/orders/${poId}/production`).then((r) => r.data),

  logShipment: (
    poId: string,
    payload: { carrierName: string; trackingNumber: string; vehicleOrWaybill?: string; challanUrl?: string; packagePhotos?: string[] },
  ) => apiClient.post(`/orders/${poId}/shipments`, payload).then((r) => r.data),

  submitGrn: (
    poId: string,
    payload: { shipmentId?: string; acceptedQty: number; rejectedQty: number; notes?: string; inspectionPhotos?: string[] },
  ) => apiClient.post(`/orders/${poId}/grn`, payload).then((r) => r.data),

  downloadPdf: (poId: string, kind: 'po' | 'invoice') =>
    apiClient.get<Blob>(`/orders/${poId}/${kind}-pdf`, { responseType: 'blob' }).then((r) => r.data),

  getOrgWallet: () => apiClient.get<OrgWalletLedger>('/wallet/organization').then((r) => r.data),

  requestOrgPayout: (payload: {
    amount: number;
    method: WithdrawalMethod;
    bankAccountId?: string;
    accountNumber?: string;
  }) => apiClient.post('/wallet/organization/withdraw', payload).then((r) => r.data),

  submitScorecard: (payload: {
    purchaseOrderId: string;
    qualityRating: number;
    deliveryRating: number;
    communicationRating: number;
    documentationRating: number;
    feedback: string;
  }) => apiClient.post('/reviews/order', payload).then((r) => r.data),
};
