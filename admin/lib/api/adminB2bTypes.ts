export type KybStatus = 'UNVERIFIED' | 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED';
export type KybDocStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface AdminKybDocument {
  id: string;
  organizationId: string;
  type: string;
  documentNumber?: string | null;
  fileUrl: string;
  fileName: string;
  status: KybDocStatus;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface AdminBankAccount {
  id: string;
  organizationId: string;
  bankName: string;
  branchName: string;
  accountTitle: string;
  accountNumber: string;
  routingNumber: string;
  isDefault: boolean;
  isVerified: boolean;
}

export interface AdminKybOrganization {
  id: string;
  slug: string;
  legalName: string;
  tradeName?: string | null;
  binVatNumber?: string | null;
  tradeLicenseNo?: string | null;
  city?: string | null;
  kybStatus: KybStatus;
  kybRejectionReason?: string | null;
  walletBalance: number | string;
  updatedAt: string;
  kybDocuments: AdminKybDocument[];
  bankAccounts: AdminBankAccount[];
  _count?: { members: number; catalogProducts: number };
}

export interface AdminDepositProof {
  id: string;
  poId: string;
  bankName: string;
  branchName?: string | null;
  referenceNumber: string;
  slipFileUrl: string;
  amount: number | string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  rejectionReason?: string | null;
  createdAt: string;
  purchaseOrder: { id: string; poNumber: string; escrowAmount: number | string };
}

export interface AdminCatalogProduct {
  id: string;
  sku: string;
  title: string;
  basePrice: number | string;
  moq: number;
  unit: string;
  isActive: boolean;
  createdAt: string;
  organization: { id: string; legalName: string; tradeName?: string | null; kybStatus: KybStatus };
  category?: { id: string; name: string } | null;
}

export interface AdminRfqSummary {
  id: string;
  rfqNumber: string;
  title: string;
  status: string;
  isFlagged: boolean;
  flagReason?: string | null;
  createdAt: string;
  buyerOrg: { id: string; legalName: string; tradeName?: string | null; kybStatus: KybStatus };
  _count?: { lineItems: number; quotes: number };
}

export interface AdminFlaggedQuote {
  id: string;
  quoteNumber: string;
  totalAmount: number | string;
  status: string;
  supplierOrg: { id: string; legalName: string; tradeName?: string | null };
  rfq: { id: string; rfqNumber: string; title: string };
}

export interface AdminPoDisputeDossier {
  id: string;
  poNumber: string;
  status: string;
  escrowAmount: number | string;
  releasedAmount: number | string;
  platformFee: number | string;
  incoterms?: string | null;
  createdAt: string;
  buyerOrg: { id: string; legalName: string; tradeName?: string | null; city?: string | null };
  supplierOrg: { id: string; legalName: string; tradeName?: string | null; city?: string | null };
  lineItems?: Array<{ id: string; title: string; sku: string; qty: number; unitPrice: number | string; lineTotal: number | string }>;
  milestones?: Array<{ id: string; title: string; sequence: number; amount: number | string; status: string }>;
  shipments?: Array<{ id: string; carrierName: string; trackingNumber?: string | null; challanNumber?: string | null; challanFileUrl?: string | null; dispatchPhotos?: string[]; dispatchedAt: string }>;
  grns?: Array<{ id: string; acceptedQty: number; rejectedQty: number; inspectionNotes?: string | null; inspectionPhotos?: string[]; status: string; createdAt: string }>;
  _count?: { shipments: number; grns: number };
}

export interface B2bAnalyticsSummary {
  b2bGmv: number;
  b2bPlatformFees: number;
  activePoEscrowHeld: number;
  organizationWalletTotal: number;
  pendingProofsCount: number;
  verifiedBankInflows: number;
  pendingWithdrawalLiabilities: number;
  verifiedOrgsCount: number;
  pendingKybCount: number;
  activeSkusCount: number;
  openRfqsCount: number;
  ledgerVariance: number;
}
