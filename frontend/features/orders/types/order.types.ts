import type { Incoterms } from '@/features/products/types/product.types';

export type OrderPaymentMethod = 'SSLCOMMERZ' | 'BANK_EFT_PROOF';
export type OrderStatus =
  | 'PENDING_INTERNAL_APPROVAL'
  | 'AWAITING_FUNDING'
  | 'FUNDED'
  | 'IN_PRODUCTION'
  | 'DISPATCHED'
  | 'PARTIALLY_RECEIVED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'REFUNDED';

export type MilestoneTrigger = 'ADVANCE' | 'ON_DISPATCH' | 'ON_GRN';
export type MilestoneStatus = 'LOCKED' | 'ELIGIBLE' | 'RELEASED' | 'REFUNDED';
export type GrnDecision = 'ACCEPTED' | 'PARTIAL' | 'REJECTED';
export type DepositProofStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type WithdrawalMethod = 'BKASH' | 'NAGAD' | 'BANK_EFT' | 'RTGS' | 'CORPORATE_CHEQUE';

export interface PoLineItem {
  id: string;
  productId?: string | null;
  itemName: string;
  skuOrPartNo?: string | null;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  taxPercent: number;
  lineTotal: number;
}

export interface PoMilestoneItem {
  id: string;
  sequence: number;
  title: string;
  percentage: number;
  amount: number;
  triggerType: MilestoneTrigger;
  status: MilestoneStatus;
  releasedAt?: string | null;
}

export interface EscrowDepositProofItem {
  id: string;
  bankName: string;
  transactionRef: string;
  transferDate: string;
  amount: number;
  slipUrl: string;
  status: DepositProofStatus;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface ShipmentItem {
  id: string;
  carrierName: string;
  trackingNumber: string;
  vehicleOrWaybill?: string | null;
  challanUrl?: string | null;
  dispatchedAt: string;
  estimatedArrival?: string | null;
  packagePhotos: string[];
}

export interface GoodsReceiptNoteItem {
  id: string;
  acceptedQty: number;
  rejectedQty: number;
  notes?: string | null;
  inspectionPhotos: string[];
  decision: GrnDecision;
  createdAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  poNumber: string;
  rfqId?: string | null;
  quoteId?: string | null;
  buyerOrgId: string;
  supplierOrgId: string;
  subtotal: number;
  vatAmount: number;
  shippingCost: number;
  platformFee: number;
  escrowAmount: number;
  releasedAmount: number;
  paymentMethod: OrderPaymentMethod;
  status: OrderStatus;
  incoterms: Incoterms;
  deliveryCity: string;
  deliveryAddress: string;
  createdAt: string;
  buyerOrg?: { id: string; slug: string; legalName: string; tradeName?: string | null; binVatNumber?: string | null; city?: string | null };
  supplierOrg?: { id: string; slug: string; legalName: string; tradeName?: string | null; binVatNumber?: string | null; city?: string | null };
  lineItems?: PoLineItem[];
  milestones?: PoMilestoneItem[];
  depositProofs?: EscrowDepositProofItem[];
  shipments?: ShipmentItem[];
  grns?: GoodsReceiptNoteItem[];
  invoices?: Array<{ id: string; invoiceNumber: string; totalAmount: number; issuedAt: string }>;
  _count?: { lineItems: number; shipments: number; grns: number };
}

export interface OrgWalletLedger {
  organization: { id: string; slug: string; legalName: string; tradeName?: string | null; kybStatus: string };
  walletBalance: number;
  withdrawals: Array<{ id: string; amount: number; method: WithdrawalMethod; accountNumber: string; status: string; createdAt: string }>;
  bankAccounts: Array<{ id: string; bankName: string; branchName: string; accountNumber: string; isVerified: boolean; isDefault: boolean }>;
  recentOrders: Array<{ id: string; poNumber: string; escrowAmount: number; releasedAmount: number; status: OrderStatus; createdAt: string }>;
}
