import { Injectable } from '@nestjs/common';
import { QuoteStatus } from '@prisma/client';
import type { SubmitQuoteDto } from '../dto/submit-quote.dto.js';
import { QuotesComparisonSubService } from './quotes-comparison-sub.service.js';
import { QuotesNegotiationSubService } from './quotes-negotiation-sub.service.js';
import { QuotesSubmissionSubService } from './quotes-submission-sub.service.js';

@Injectable()
export class QuotesService {
  constructor(
    private readonly submissionSub: QuotesSubmissionSubService,
    private readonly comparisonSub: QuotesComparisonSubService,
    private readonly negotiationSub: QuotesNegotiationSubService,
  ) {}

  submitQuote(supplierOrgId: string, userId: string, dto: SubmitQuoteDto) {
    return this.submissionSub.submitQuote(supplierOrgId, userId, dto);
  }

  listSupplierQuotes(supplierOrgId: string) {
    return this.comparisonSub.listSupplierQuotes(supplierOrgId);
  }

  getSupplierQuoteForRfq(rfqId: string, supplierOrgId: string) {
    return this.comparisonSub.getSupplierQuoteForRfq(rfqId, supplierOrgId);
  }

  getComparisonMatrix(buyerOrgId: string, rfqId: string) {
    return this.comparisonSub.getComparisonMatrix(buyerOrgId, rfqId);
  }

  requestRevision(buyerOrgId: string, rfqId: string, quoteId: string, reason: string) {
    return this.negotiationSub.requestRevision(buyerOrgId, rfqId, quoteId, reason);
  }

  updateQuoteStatus(
    buyerOrgId: string,
    rfqId: string,
    quoteId: string,
    status: typeof QuoteStatus.SHORTLISTED | typeof QuoteStatus.REJECTED,
  ) {
    return this.negotiationSub.updateQuoteStatus(buyerOrgId, rfqId, quoteId, status);
  }

  getAuthorizedQuoteForPdf(quoteId: string, viewerOrgId: string) {
    return this.negotiationSub.getAuthorizedQuoteForPdf(quoteId, viewerOrgId);
  }
}
