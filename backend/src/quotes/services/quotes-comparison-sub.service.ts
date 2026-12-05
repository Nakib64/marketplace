import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RfqStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class QuotesComparisonSubService {
  constructor(private readonly prisma: PrismaService) {}

  async listSupplierQuotes(supplierOrgId: string) {
    return this.prisma.quote.findMany({
      where: { supplierOrgId },
      orderBy: { updatedAt: 'desc' },
      include: {
        rfq: { select: { id: true, rfqNumber: true, slug: true, title: true, status: true, bidDeadline: true } },
        _count: { select: { lineItems: true } },
      },
    });
  }

  async getSupplierQuoteForRfq(rfqId: string, supplierOrgId: string) {
    return this.prisma.quote.findUnique({
      where: { rfqId_supplierOrgId: { rfqId, supplierOrgId } },
      include: { lineItems: true },
    });
  }

  async getComparisonMatrix(buyerOrgId: string, rfqId: string) {
    const rfq = await this.prisma.rfq.findUnique({
      where: { id: rfqId },
      include: {
        lineItems: { orderBy: { sortOrder: 'asc' } },
        quotes: {
          orderBy: { totalAmount: 'asc' },
          include: {
            supplierOrg: {
              select: { id: true, slug: true, legalName: true, tradeName: true, kybStatus: true, onTimeDeliveryRate: true, city: true },
            },
            lineItems: true,
          },
        },
      },
    });
    if (!rfq) throw new NotFoundException('RFQ not found');
    if (rfq.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied for this RFQ matrix');

    const now = new Date();
    const isSealedLocked = rfq.isSealedBid && rfq.status === RfqStatus.OPEN && now < rfq.bidDeadline;
    if (isSealedLocked) {
      return {
        sealed: true,
        rfq: { id: rfq.id, rfqNumber: rfq.rfqNumber, title: rfq.title, status: rfq.status, bidDeadline: rfq.bidDeadline },
        totalQuotesSubmitted: rfq.quotes.length,
        lowestTotalQuoteId: null,
        fastestLeadTimeQuoteId: null,
        vendors: [],
        rows: [],
      };
    }

    const lowestTotalQuoteId = rfq.quotes[0]?.id || null;
    const fastestQuote = [...rfq.quotes].sort((a, b) => a.leadTimeDays - b.leadTimeDays)[0];

    const vendors = rfq.quotes.map((q) => ({
      quoteId: q.id,
      supplierOrgId: q.supplierOrgId,
      supplierName: q.supplierOrg.tradeName || q.supplierOrg.legalName,
      supplierSlug: q.supplierOrg.slug,
      kybStatus: q.supplierOrg.kybStatus,
      onTimeDeliveryRate: q.supplierOrg.onTimeDeliveryRate,
      proformaNumber: q.proformaNumber,
      status: q.status,
      revisionNumber: q.revisionNumber,
      subtotal: Number(q.subtotal),
      shippingCost: Number(q.shippingCost),
      vatPercent: Number(q.vatPercent),
      vatAmount: Number(q.vatAmount),
      totalAmount: Number(q.totalAmount),
      leadTimeDays: q.leadTimeDays,
      validUntil: q.validUntil,
    }));

    const rows = rfq.lineItems.map((line) => {
      let bestUnitPrice = Number.POSITIVE_INFINITY;
      let lowestUnitPriceQuoteId: string | null = null;
      const cells = rfq.quotes.map((q) => {
        const match = q.lineItems.find((ql) => ql.rfqLineItemId === line.id);
        const unitPrice = match ? Number(match.unitPrice) : null;
        if (unitPrice !== null && unitPrice < bestUnitPrice) {
          bestUnitPrice = unitPrice;
          lowestUnitPriceQuoteId = q.id;
        }
        return { quoteId: q.id, supplierOrgId: q.supplierOrgId, unitPrice, moq: match?.moq ?? null, lineTotal: match ? Number(match.lineTotal) : null, notes: match?.notes ?? null };
      });
      return {
        rfqLineItemId: line.id,
        itemName: line.itemName,
        skuOrPartNo: line.skuOrPartNo,
        quantity: line.quantity,
        unitOfMeasure: line.unitOfMeasure,
        targetUnitPrice: line.targetUnitPrice ? Number(line.targetUnitPrice) : null,
        lowestUnitPriceQuoteId,
        cells,
      };
    });

    return {
      sealed: false,
      rfq: { id: rfq.id, rfqNumber: rfq.rfqNumber, title: rfq.title, status: rfq.status, bidDeadline: rfq.bidDeadline },
      totalQuotesSubmitted: rfq.quotes.length,
      lowestTotalQuoteId,
      fastestLeadTimeQuoteId: fastestQuote?.id || null,
      vendors,
      rows,
    };
  }
}
