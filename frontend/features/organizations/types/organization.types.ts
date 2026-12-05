import type { KybStatus, OrgRole, OrgType } from '@/types/user';

export type KybDocType =
  | 'TRADE_LICENSE'
  | 'TIN'
  | 'VAT_BIN'
  | 'BANK_SOLVENCY'
  | 'ISO_CERT'
  | 'BSTI_CERT';

export type KybDocStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface OrganizationDetail {
  id: string;
  slug: string;
  type: OrgType;
  legalName: string;
  tradeName?: string | null;
  tradeLicenseNo?: string | null;
  tinNumber?: string | null;
  binVatNumber?: string | null;
  kybStatus: KybStatus;
  kybRejectionReason?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  factoryAddress?: string | null;
  city?: string | null;
  country?: string | null;
  annualCapacity?: string | null;
  walletBalance: string | number;
  onTimeDeliveryRate: number;
  rating: number;
  totalOrders: number;
}

export interface OrganizationMemberItem {
  id: string;
  organizationId: string;
  userId: string;
  orgRole: OrgRole;
  approvalLimit: string | number | null;
  isActive: boolean;
  user: {
    id: string;
    email: string;
    role: string;
    isEmailVerified: boolean;
  };
}

export interface KybDocumentItem {
  id: string;
  docType: KybDocType;
  title: string;
  fileUrl: string;
  documentNumber?: string | null;
  expiresAt?: string | null;
  status: KybDocStatus;
  rejectionReason?: string | null;
  createdAt: string;
}

export interface BankAccountItem {
  id: string;
  bankName: string;
  branchName: string;
  accountTitle: string;
  accountNumber: string;
  routingNumber: string;
  isVerified: boolean;
  isDefault: boolean;
  titleAlignmentVerified?: boolean;
}

export interface PublicSupplierItem {
  id: string;
  slug: string;
  type: OrgType;
  legalName: string;
  tradeName?: string | null;
  kybStatus: KybStatus;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  city?: string | null;
  country?: string | null;
  factoryAddress?: string | null;
  annualCapacity?: string | null;
  onTimeDeliveryRate: number;
  rating: number;
  totalOrders: number;
  kybDocuments: Array<{
    id: string;
    docType: KybDocType;
    title: string;
    expiresAt?: string | null;
  }>;
}
