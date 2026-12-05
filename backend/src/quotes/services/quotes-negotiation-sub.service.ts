import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { QuoteStatus, RfqStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { ProformaPdfInput } from '../utils/proforma-pdf.util.js';

@Injectable()
export class QuotesNegotiationSubService {
  constructor(private readonly prisma: PrismaService) {}

  async requestRevision(buyerOrgId: string, rfqId: string, quoteId: string, reason: string) {
    const quote = await this.prisma.quote.findFirst({
      where: { id: quoteId, rfqId },
      include: { rfq: { select: { buyerOrgId: true } } },
    });
    if (!quote) throw new NotFoundException('Quote not found on this RFQ');
    if (quote.rfq.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied');
    return this.prisma.quote.update({
      where: { id: quoteId },
      data: { status: QuoteStatus.REVISED, revisionReason: reason.trim() },
    });
  }

  async updateQuoteStatus(
    buyerOrgId: string,
    rfqId: string,
    quoteId: string,
    status: typeof QuoteStatus.SHORTLISTED | typeof QuoteStatus.REJECTED,
  ) {
    const quote = await this.prisma.quote.findFirst({
      where: { id: quoteId, rfqId },
      include: { rfq: { select: { id: true, buyerOrgId: true, status: true } } },
    });
    if (!quote) throw new NotFoundException('Quote not found on this RFQ');
    if (quote.rfq.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied');

    return this.prisma.$transaction(async (tx) => {
      if (status === QuoteStatus.SHORTLISTED && quote.rfq.status === RfqStatus.OPEN) {
        await tx.rfq.update({ where: { id: rfqId }, data: { status: RfqStatus.UNDER_REVIEW } });
      }
      return tx.quote.update({ where: { id: quoteId }, data: { status } });
    });
  }

  async getAuthorizedQuoteForPdf(quoteId: string, viewerOrgId: string): Promise<ProformaPdfInput> {
    const quote = await this.prisma.quote.findUnique({
      where: { id: quoteId },
      include: {
        supplierOrg: { select: { legalName: true, tradeName: true } },
        rfq: { include: { buyerOrg: { select: { id: true, legalName: true, tradeName: true } } } },
        lineItems: { include: { rfqLineItem: { select: { itemName: true, quantity: true, unitOfMeasure: true } } } },
      },
    });
    if (!quote) throw new NotFoundException('Quote not found');

    const isSupplier = quote.supplierOrgId === viewerOrgId;
    const isBuyer = quote.rfq.buyerOrgId === viewerOrgId;
    if (!isSupplier && !isBuyer) {
      throw new ForbiddenException('Only buyer or submitting supplier can download this Proforma Invoice.');
    }
    if (isBuyer && quote.rfq.isSealedBid && quote.rfq.status === RfqStatus.OPEN && new Date() < quote.rfq.bidDeadline) {
      throw new ForbiddenException('Proforma Invoices remain sealed until bid deadline or review phase.');
    }

    return {
      proformaNumber: quote.proformaNumber,
      rfqNumber: quote.rfq.rfqNumber,
      rfqTitle: quote.rfq.title,
      buyerName: quote.rfq.buyerOrg.tradeName || quote.rfq.buyerOrg.legalName,
      supplierName: quote.supplierOrg.tradeName || quote.supplierOrg.legalName,
      leadTimeDays: quote.leadTimeDays,
      validUntil: quote.validUntil,
      subtotal: Number(quote.subtotal),
      shippingCost: Number(quote.shippingCost),
      vatPercent: Number(quote.vatPercent),
      vatAmount: Number(quote.vatAmount),
      totalAmount: Number(quote.totalAmount),
      lines: quote.lineItems.map((l) => ({
        itemName: l.rfqLineItem.itemName,
        quantity: l.rfqLineItem.quantity,
        unitOfMeasure: l.rfqLineItem.unitOfMeasure,
        unitPrice: Number(l.unitPrice),
        lineTotal: Number(l.lineTotal),
      })),
    };
  }
}
