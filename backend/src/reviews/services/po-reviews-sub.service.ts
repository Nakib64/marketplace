import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, ReviewStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreatePoReviewDto } from '../dto/create-po-review.dto.js';

@Injectable()
export class PoReviewsSubService {
  constructor(private readonly prisma: PrismaService) {}

  async submitPoScorecard(reviewerId: string, viewerOrgId: string, dto: CreatePoReviewDto) {
    const po = await this.prisma.purchaseOrder.findUnique({ where: { id: dto.purchaseOrderId } });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.status !== OrderStatus.COMPLETED) {
      throw new BadRequestException('Vendor scorecards can only be submitted on COMPLETED orders.');
    }
    const isBuyer = po.buyerOrgId === viewerOrgId;
    const isSupplier = po.supplierOrgId === viewerOrgId;
    if (!isBuyer && !isSupplier) throw new ForbiddenException('You are not a party to this Purchase Order.');

    const existing = await this.prisma.review.findUnique({
      where: { purchaseOrderId_reviewerId: { purchaseOrderId: po.id, reviewerId } },
    });
    if (existing) throw new ConflictException('You already submitted a scorecard for this Purchase Order.');

    const avg = Math.round(
      (dto.qualityRating + dto.deliveryRating + dto.communicationRating + dto.documentationRating) / 4,
    );
    const revieweeId = po.approvedByUserId || po.createdByUserId;

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          purchaseOrderId: po.id,
          supplierOrgId: isBuyer ? po.supplierOrgId : null,
          reviewerId,
          revieweeId,
          rating: avg,
          qualityRating: dto.qualityRating,
          deliveryRating: dto.deliveryRating,
          communicationRating: dto.communicationRating,
          documentationRating: dto.documentationRating,
          feedback: dto.feedback.trim(),
          status: ReviewStatus.PUBLISHED,
        },
      });

      if (isBuyer) {
        const published = await tx.review.findMany({
          where: { supplierOrgId: po.supplierOrgId, status: ReviewStatus.PUBLISHED },
          select: { rating: true, deliveryRating: true },
        });
        if (published.length > 0) {
          const avgOrgRating = published.reduce((s, r) => s + r.rating, 0) / published.length;
          const onTimePct =
            (published.reduce((s, r) => s + ((r.deliveryRating ?? r.rating) / 5) * 100, 0)) / published.length;
          await tx.organization.update({
            where: { id: po.supplierOrgId },
            data: {
              rating: Number(avgOrgRating.toFixed(1)),
              onTimeDeliveryRate: Number(onTimePct.toFixed(1)),
            },
          });
        }
      }
      return created;
    });
  }

  async getOrganizationReviews(orgId: string) {
    return this.prisma.review.findMany({
      where: { supplierOrgId: orgId, status: ReviewStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }
}
