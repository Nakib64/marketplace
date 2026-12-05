export type RfqVisibility = 'BROADCAST' | 'DIRECT_INVITE';
export type RfqStatus = 'DRAFT' | 'OPEN' | 'UNDER_REVIEW' | 'AWARDED' | 'CANCELED';
export type QuoteStatus = 'PENDING' | 'SHORTLISTED' | 'REVISED' | 'ACCEPTED' | 'REJECTED';

export interface QuoteSubmissionPayload {
  rfqId: string;
  shippingCost: number;
  vatPercent: number;
  leadTimeDays: number;
  validUntil: string;
  notes?: string;
  lineItems: Array<{
    rfqLineItemId: string;
    unitPrice: number;
    moq: number;
    notes?: string;
  }>;
}

export interface MatrixVendorSummary {
  quoteId: string;
  supplierOrgId: string;
  supplierName: string;
  supplierSlug: string;
  kybStatus: string;
  onTimeDeliveryRate: number;
  proformaNumber: string;
  status: QuoteStatus;
  revisionNumber: number;
  subtotal: number;
  shippingCost: number;
  vatPercent: number;
  vatAmount: number;
  totalAmount: number;
  leadTimeDays: number;
  validUntil: string;
}

export interface QuoteComparisonMatrix {
  sealed: boolean;
  rfq: { id: string; rfqNumber: string; title: string; status: RfqStatus; bidDeadline: string };
  totalQuotesSubmitted: number;
  lowestTotalQuoteId: string | null;
  fastestLeadTimeQuoteId: string | null;
  vendors: MatrixVendorSummary[];
  rows: Array<{
    rfqLineItemId: string;
    itemName: string;
    skuOrPartNo: string | null;
    quantity: number;
    unitOfMeasure: string;
    targetUnitPrice: number | null;
    lowestUnitPriceQuoteId: string | null;
    cells: Array<{
      quoteId: string;
      supplierOrgId: string;
      unitPrice: number | null;
      moq: number | null;
      lineTotal: number | null;
      notes: string | null;
    }>;
  }>;
}
