import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Incoterms, RfqStatus, RfqVisibility } from '@prisma/client';
import * as crypto from 'node:crypto';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateRfqDto } from '../dto/create-rfq.dto.js';
import type { AnswerClarificationDto, CreateClarificationDto } from '../dto/rfq-line-item.dto.js';

@Injectable()
export class RfqCreationSubService {
  constructor(private readonly prisma: PrismaService) {}

  private buildSlugAndNumber(title: string) {
    const clean = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
    const suffix = crypto.randomBytes(3).toString('hex');
    const year = new Date().getFullYear();
    const code = crypto.randomInt(1000, 9999);
    return {
      slug: `${clean || 'rfq'}-${suffix}`,
      rfqNumber: `RFQ-${year}-${code}-${suffix.slice(0, 2).toUpperCase()}`,
    };
  }

  async createRfq(buyerOrgId: string, userId: string, dto: CreateRfqDto) {
    const bidDeadline = new Date(dto.bidDeadline);
    const deliveryDeadline = new Date(dto.deliveryDeadline);
    if (deliveryDeadline <= bidDeadline) {
      throw new BadRequestException('Delivery deadline must be strictly after the bid deadline.');
    }
    const targetStatus = dto.status === RfqStatus.DRAFT ? RfqStatus.DRAFT : RfqStatus.OPEN;
    if (targetStatus === RfqStatus.OPEN && bidDeadline <= new Date()) {
      throw new BadRequestException('Bid deadline must be in the future when publishing an open RFQ.');
    }
    if (dto.visibility === RfqVisibility.DIRECT_INVITE && !dto.invitedSupplierOrgIds?.length) {
      throw new BadRequestException('Direct-invite RFQs must invite at least one supplier organization.');
    }

    const productIds = dto.lineItems.map((l) => l.productId).filter((id): id is string => Boolean(id));
    if (productIds.length) {
      const existingCount = await this.prisma.catalogProduct.count({ where: { id: { in: productIds } } });
      if (existingCount !== new Set(productIds).size) {
        throw new BadRequestException('One or more referenced catalog products do not exist.');
      }
    }

    const { slug, rfqNumber } = this.buildSlugAndNumber(dto.title);
    return this.prisma.rfq.create({
      data: {
        rfqNumber,
        slug,
        buyerOrgId,
        createdByUserId: userId,
        title: dto.title.trim(),
        notes: dto.notes?.trim() || null,
        categoryId: dto.categoryId || null,
        subCategoryId: dto.subCategoryId || null,
        visibility: dto.visibility ?? RfqVisibility.BROADCAST,
        invitedSupplierOrgIds: dto.invitedSupplierOrgIds || [],
        deliveryCity: dto.deliveryCity.trim(),
        deliveryAddress: dto.deliveryAddress.trim(),
        incoterms: dto.incoterms ?? Incoterms.EXW,
        bidDeadline,
        deliveryDeadline,
        isSealedBid: dto.isSealedBid ?? true,
        preferredPaymentTerms: dto.preferredPaymentTerms?.trim() || null,
        attachmentUrls: dto.attachmentUrls || [],
        status: targetStatus,
        lineItems: {
          create: dto.lineItems.map((line, index) => ({
            productId: line.productId || null,
            itemName: line.itemName.trim(),
            skuOrPartNo: line.skuOrPartNo?.trim() || null,
            specifications: line.specifications?.trim() || null,
            quantity: line.quantity,
            unitOfMeasure: line.unitOfMeasure.trim(),
            targetUnitPrice: line.targetUnitPrice ?? null,
            referenceImageUrl: line.referenceImageUrl || null,
            sortOrder: index,
          })),
        },
      },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } }, category: true },
    });
  }

  async updateRfqStatus(buyerOrgId: string, rfqId: string, status: RfqStatus) {
    const rfq = await this.prisma.rfq.findUnique({ where: { id: rfqId }, select: { id: true, buyerOrgId: true } });
    if (!rfq) throw new NotFoundException('RFQ not found');
    if (rfq.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied for this RFQ');
    return this.prisma.rfq.update({ where: { id: rfqId }, data: { status } });
  }

  async askClarification(rfqId: string, supplierOrgId: string, userId: string, dto: CreateClarificationDto) {
    const rfq = await this.prisma.rfq.findUnique({ where: { id: rfqId }, select: { id: true, buyerOrgId: true, status: true } });
    if (!rfq) throw new NotFoundException('RFQ not found');
    if (rfq.buyerOrgId === supplierOrgId) throw new BadRequestException('Buyers cannot post supplier questions on their own RFQ.');
    return this.prisma.rfqClarification.create({
      data: { rfqId, supplierOrgId, askedByUserId: userId, question: dto.question.trim() },
      include: { supplierOrg: { select: { id: true, legalName: true, tradeName: true } } },
    });
  }

  async answerClarification(buyerOrgId: string, rfqId: string, clarificationId: string, userId: string, dto: AnswerClarificationDto) {
    const row = await this.prisma.rfqClarification.findFirst({
      where: { id: clarificationId, rfqId },
      include: { rfq: { select: { buyerOrgId: true } } },
    });
    if (!row) throw new NotFoundException('Clarification question not found');
    if (row.rfq.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Only buyer organization can answer tender questions');
    return this.prisma.rfqClarification.update({
      where: { id: clarificationId },
      data: { answer: dto.answer.trim(), answeredByUserId: userId, answeredAt: new Date() },
    });
  }
}
