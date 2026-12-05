export type QuoteJobType = 'QUOTE_SUBMITTED' | 'QUOTE_REVISED';

export interface QuoteJobPayload {
  quoteId: string;
  rfqId: string;
  totalAmount: number;
  notes?: string;
  lineNotes?: string[];
}
