import type { Incoterms } from '@/features/products/types/product.types';
import type { RfqStatus, RfqVisibility } from './quote.types';

export * from './quote.types';

export interface RfqLineItemPayload {
  id?: string;
  productId?: string;
  itemName: string;
  skuOrPartNo?: string;
  specifications?: string;
  quantity: number;
  unitOfMeasure: string;
  targetUnitPrice?: number;
  referenceImageUrl?: string;
}

export interface RfqClarificationItem {
  id: string;
  supplierOrgId: string;
  question: string;
  answer: string | null;
  answeredAt: string | null;
  createdAt: string;
  supplierOrg: { id: string; legalName: string; tradeName: string | null };
}

export interface RfqItem {
  id: string;
  rfqNumber: string;
  slug: string;
  buyerOrgId: string;
  title: string;
  notes: string | null;
  visibility: RfqVisibility;
  deliveryCity: string;
  deliveryAddress: string;
  incoterms: Incoterms;
  bidDeadline: string;
  deliveryDeadline: string;
  isSealedBid: boolean;
  preferredPaymentTerms: string | null;
  attachmentUrls: string[];
  status: RfqStatus;
  createdAt: string;
  category?: { id: string; name: string; slug: string } | null;
  buyerOrg?: {
    id: string;
    slug: string;
    legalName: string;
    tradeName: string | null;
    kybStatus: string;
    city: string | null;
  };
  lineItems: RfqLineItemPayload[];
  clarifications?: RfqClarificationItem[];
  lineItemCount?: number;
  quoteCount?: number;
}

export interface CreateRfqPayload {
  title: string;
  notes?: string;
  categoryId?: string;
  visibility?: RfqVisibility;
  deliveryCity: string;
  deliveryAddress: string;
  incoterms?: Incoterms;
  bidDeadline: string;
  deliveryDeadline: string;
  isSealedBid?: boolean;
  preferredPaymentTerms?: string;
  attachmentUrls?: string[];
  lineItems: Array<Omit<RfqLineItemPayload, 'id'>>;
}

export interface RfqSearchParams {
  q?: string;
  category?: string;
  incoterms?: Incoterms;
  verifiedBuyerOnly?: boolean;
  sort?: 'deadline_asc' | 'newest';
  page?: number;
  limit?: number;
}
