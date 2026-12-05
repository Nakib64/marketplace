import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLoggerService } from '../audit/services/audit-logger.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AdminCatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  listCatalogProducts(q?: string, activeOnly?: boolean) {
    return this.prisma.catalogProduct.findMany({
      where: {
        ...(activeOnly !== undefined ? { isActive: activeOnly } : {}),
        ...(q ? { OR: [{ title: { contains: q, mode: 'insensitive' } }, { sku: { contains: q, mode: 'insensitive' } }] } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        organization: { select: { id: true, legalName: true, tradeName: true, kybStatus: true } },
        category: { select: { id: true, name: true } },
        images: { take: 1, orderBy: { order: 'asc' } },
      },
      take: 100,
    });
  }

  async toggleProductActive(adminId: string, productId: string, isActive: boolean, reason?: string) {
    const product = await this.prisma.catalogProduct.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Catalog product not found.');
    const updated = await this.prisma.catalogProduct.update({ where: { id: productId }, data: { isActive } });
    await this.auditLogger.logAction({
      adminId,
      action: isActive ? 'CATALOG_PRODUCT_ENABLED' : 'CATALOG_PRODUCT_DISABLED',
      targetType: 'CATALOG_PRODUCT',
      targetId: productId,
      details: reason,
    });
    return updated;
  }

  async listRfqsAndFlaggedQuotes(flaggedOnly = false) {
    const [rfqs, flaggedQuotes] = await Promise.all([
      this.prisma.rfq.findMany({
        where: flaggedOnly ? { isFlagged: true } : undefined,
        orderBy: { createdAt: 'desc' },
        include: {
          buyerOrg: { select: { id: true, legalName: true, tradeName: true, kybStatus: true } },
          _count: { select: { lineItems: true, quotes: true } },
        },
        take: 80,
      }),
      this.prisma.quote.findMany({
        where: { isFlagged: true },
        orderBy: { updatedAt: 'desc' },
        include: {
          supplierOrg: { select: { id: true, legalName: true, tradeName: true } },
          rfq: { select: { id: true, rfqNumber: true, title: true } },
        },
        take: 40,
      }),
    ]);
    return { rfqs, flaggedQuotes };
  }

  async setRfqFlag(adminId: string, rfqId: string, isFlagged: boolean, flagReason?: string) {
    const rfq = await this.prisma.rfq.findUnique({ where: { id: rfqId } });
    if (!rfq) throw new NotFoundException('RFQ not found.');
    const updated = await this.prisma.rfq.update({
      where: { id: rfqId },
      data: { isFlagged, flagReason: isFlagged ? flagReason?.trim() || 'Flagged by compliance review' : null },
    });
    await this.auditLogger.logAction({
      adminId,
      action: isFlagged ? 'RFQ_FLAGGED' : 'RFQ_UNFLAGGED',
      targetType: 'RFQ',
      targetId: rfqId,
      details: flagReason,
    });
    return updated;
  }
}
