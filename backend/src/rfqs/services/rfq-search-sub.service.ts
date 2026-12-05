import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { KybStatus, Prisma, RfqStatus, RfqVisibility } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { SearchRfqsDto } from '../dto/search-rfqs.dto.js';

@Injectable()
export class RfqSearchSubService {
  constructor(private readonly prisma: PrismaService) {}

  async searchPublicRfqs(dto: SearchRfqsDto) {
    const page = dto.page || 1;
    const limit = dto.limit || 16;
    const where: Prisma.RfqWhereInput = {
      visibility: RfqVisibility.BROADCAST,
      status: dto.openOnly === false ? { in: [RfqStatus.OPEN, RfqStatus.UNDER_REVIEW] } : RfqStatus.OPEN,
      isFlagged: false,
      ...(dto.category ? { category: { slug: dto.category } } : {}),
      ...(dto.deliveryCity ? { deliveryCity: { contains: dto.deliveryCity, mode: 'insensitive' } } : {}),
      ...(dto.incoterms ? { incoterms: dto.incoterms } : {}),
      ...(dto.verifiedBuyerOnly ? { buyerOrg: { kybStatus: KybStatus.VERIFIED } } : {}),
      ...(dto.q
        ? {
            OR: [
              { title: { contains: dto.q, mode: 'insensitive' } },
              { rfqNumber: { contains: dto.q, mode: 'insensitive' } },
              { lineItems: { some: { itemName: { contains: dto.q, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.RfqOrderByWithRelationInput =
      dto.sort === 'deadline_asc' ? { bidDeadline: 'asc' } : { createdAt: 'desc' };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.rfq.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          buyerOrg: { select: { id: true, slug: true, legalName: true, tradeName: true, kybStatus: true, city: true } },
          lineItems: { orderBy: { sortOrder: 'asc' }, take: 4 },
          _count: { select: { lineItems: true, quotes: true } },
        },
      }),
      this.prisma.rfq.count({ where }),
    ]);

    return {
      items: items.map((r) => ({ ...r, lineItemCount: r._count.lineItems, quoteCount: r._count.quotes })),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  async getRfqDetail(slugOrId: string, verifiedUserId?: string, requestedOrgId?: string) {
    const rfq = await this.prisma.rfq.findFirst({
      where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        buyerOrg: { select: { id: true, slug: true, legalName: true, tradeName: true, kybStatus: true, city: true } },
        lineItems: {
          orderBy: { sortOrder: 'asc' },
          include: { product: { select: { id: true, slug: true, sku: true, title: true } } },
        },
        clarifications: {
          where: { isPublic: true },
          orderBy: { createdAt: 'desc' },
          include: { supplierOrg: { select: { id: true, legalName: true, tradeName: true } } },
        },
        _count: { select: { quotes: true } },
      },
    });
    if (!rfq) throw new NotFoundException('RFQ tender not found');

    let verifiedOrgIds: string[] = [];
    if (verifiedUserId && this.prisma.organizationMember?.findMany) {
      const memberships = await this.prisma.organizationMember.findMany({
        where: { userId: verifiedUserId, isActive: true },
        select: { organizationId: true },
      });
      verifiedOrgIds = memberships.map((m) => m.organizationId);
    }

    const viewerOrgId =
      requestedOrgId && verifiedOrgIds.includes(requestedOrgId)
        ? requestedOrgId
        : verifiedOrgIds[0];

    const isBuyerMember = verifiedOrgIds.includes(rfq.buyerOrgId);
    if (rfq.isFlagged && !isBuyerMember) {
      throw new NotFoundException('RFQ tender not found');
    }

    const isInvited = verifiedOrgIds.some((orgId) => rfq.invitedSupplierOrgIds.includes(orgId));
    if (rfq.visibility === RfqVisibility.DIRECT_INVITE && !isBuyerMember && !isInvited && viewerOrgId !== rfq.buyerOrgId) {
      throw new ForbiddenException('This private RFQ is restricted to invited suppliers.');
    }
    return { ...rfq, quoteCount: rfq._count.quotes };
  }

  async listBuyerRfqs(buyerOrgId: string) {
    const items = await this.prisma.rfq.findMany({
      where: { buyerOrgId },
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { lineItems: true, quotes: true } },
      },
    });
    return items.map((r) => ({ ...r, lineItemCount: r._count.lineItems, quoteCount: r._count.quotes }));
  }
}
