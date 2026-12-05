import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { QuotesComparisonSubService } from './services/quotes-comparison-sub.service.js';
import { QuotesSubmissionSubService } from './services/quotes-submission-sub.service.js';
import { calculateQuoteTotals } from './utils/quote-math.util.js';
import { buildProformaInvoicePdf } from './utils/proforma-pdf.util.js';

describe('QuotesModule pricing math & sealed-bid matrix', () => {
  it('computes subtotal, VAT, and grand total without floating-point drift', () => {
    const res = calculateQuoteTotals(
      [
        { id: 'l1', quantity: 500 },
        { id: 'l2', quantity: 200 },
      ],
      [
        { rfqLineItemId: 'l1', unitPrice: 48.25, moq: 500 },
        { rfqLineItemId: 'l2', unitPrice: 112.1, moq: 100 },
      ],
      1500,
      7.5,
    );

    expect(res.subtotal).toBe(46545);
    expect(res.vatAmount).toBe(3490.88);
    expect(res.totalAmount).toBe(51535.88);
  });

  it('blocks an organization from submitting a quote on its own RFQ', async () => {
    const prisma: any = {
      rfq: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'rfq-1',
          buyerOrgId: 'org-1',
          status: 'OPEN',
          lineItems: [{ id: 'l1', quantity: 100 }],
        }),
      },
    };
    const sub = new QuotesSubmissionSubService(prisma, { enqueue: vi.fn() } as any);
    await expect(
      sub.submitQuote('org-1', 'u-1', {
        rfqId: 'rfq-1',
        shippingCost: 0,
        vatPercent: 0,
        leadTimeDays: 5,
        validUntil: new Date(Date.now() + 86400_000).toISOString(),
        lineItems: [{ rfqLineItemId: 'l1', unitPrice: 10, moq: 10 }],
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('redacts vendor pricing while a sealed tender is still open before bidDeadline', async () => {
    const prisma: any = {
      rfq: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'rfq-1',
          rfqNumber: 'RFQ-2026-1001',
          title: 'Kraft Bulk Tender',
          buyerOrgId: 'org-buyer',
          status: 'OPEN',
          isSealedBid: true,
          bidDeadline: new Date(Date.now() + 86400_000),
          lineItems: [{ id: 'l1', itemName: 'Box', quantity: 500, unitOfMeasure: 'pc' }],
          quotes: [{ id: 'q1', totalAmount: 25000 }],
        }),
      },
    };
    const comp = new QuotesComparisonSubService(prisma);
    const matrix = await comp.getComparisonMatrix('org-buyer', 'rfq-1');
    expect(matrix.sealed).toBe(true);
    expect(matrix.totalQuotesSubmitted).toBe(1);
    expect(matrix.vendors).toEqual([]);
  });

  it('highlights lowest unit price, lowest total, and fastest lead time after unsealing', async () => {
    const prisma: any = {
      rfq: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'rfq-1',
          rfqNumber: 'RFQ-2026-1001',
          title: 'Kraft Bulk Tender',
          buyerOrgId: 'org-buyer',
          status: 'UNDER_REVIEW',
          isSealedBid: true,
          bidDeadline: new Date(Date.now() + 86400_000),
          lineItems: [{ id: 'l1', itemName: 'Box', skuOrPartNo: 'SKU-1', quantity: 500, unitOfMeasure: 'pc', targetUnitPrice: 50 }],
          quotes: [
            {
              id: 'q-cheap', supplierOrgId: 'org-a', proformaNumber: 'PI-1', status: 'PENDING', revisionNumber: 1,
              subtotal: 20000, shippingCost: 500, vatPercent: 0, vatAmount: 0, totalAmount: 20500, leadTimeDays: 14, validUntil: new Date(),
              supplierOrg: { id: 'org-a', slug: 'a', legalName: 'Alpha Mills', tradeName: 'Alpha', kybStatus: 'VERIFIED', onTimeDeliveryRate: 97, city: 'Dhaka' },
              lineItems: [{ rfqLineItemId: 'l1', unitPrice: 40, moq: 500, lineTotal: 20000, notes: null }],
            },
            {
              id: 'q-fast', supplierOrgId: 'org-b', proformaNumber: 'PI-2', status: 'PENDING', revisionNumber: 1,
              subtotal: 22500, shippingCost: 500, vatPercent: 0, vatAmount: 0, totalAmount: 23000, leadTimeDays: 5, validUntil: new Date(),
              supplierOrg: { id: 'org-b', slug: 'b', legalName: 'Beta Pack', tradeName: 'Beta', kybStatus: 'VERIFIED', onTimeDeliveryRate: 99, city: 'Gazipur' },
              lineItems: [{ rfqLineItemId: 'l1', unitPrice: 45, moq: 250, lineTotal: 22500, notes: null }],
            },
          ],
        }),
      },
    };
    const comp = new QuotesComparisonSubService(prisma);
    const matrix = await comp.getComparisonMatrix('org-buyer', 'rfq-1');
    expect(matrix.sealed).toBe(false);
    expect(matrix.lowestTotalQuoteId).toBe('q-cheap');
    expect(matrix.fastestLeadTimeQuoteId).toBe('q-fast');
    expect(matrix.rows[0].lowestUnitPriceQuoteId).toBe('q-cheap');

    const pdf = buildProformaInvoicePdf({
      proformaNumber: 'PI-1', rfqNumber: 'RFQ-1', rfqTitle: 'Kraft', buyerName: 'Buyer Ltd',
      supplierName: 'Alpha Mills', leadTimeDays: 14, validUntil: new Date(), subtotal: 20000,
      shippingCost: 500, vatPercent: 0, vatAmount: 0, totalAmount: 20500,
      lines: [{ itemName: 'Box', quantity: 500, unitOfMeasure: 'pc', unitPrice: 40, lineTotal: 20000 }],
    });
    expect(pdf.subarray(0, 8).toString('utf8')).toBe('%PDF-1.4');
  });
});
