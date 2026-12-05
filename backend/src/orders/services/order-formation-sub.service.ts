import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderPaymentMethod, OrderStatus, QuoteStatus, RfqStatus } from '@prisma/client';
import * as crypto from 'node:crypto';
import { calculateTierBreakdown } from '../../catalog/utils/tier-pricing.util.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateDirectOrderDto, CreateOrderFromQuoteDto } from '../dto/create-order.dto.js';
import { buildDefaultPoMilestones, computePoFinancials, roundMoney } from '../utils/commission-tier.util.js';
import { resolveSupplierDiscountBps } from '../../subscriptions/utils/subscription-quota.util.js';

@Injectable()
export class OrderFormationSubService {
  constructor(private readonly prisma: PrismaService) {}

  private nextPoNumber() {
    return `PO-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
  }

  private async resolveInitialStatus(buyerOrgId: string, userId: string, escrowAmount: number) {
    const member = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId: buyerOrgId, userId } },
    });
    return member?.approvalLimit != null && escrowAmount > Number(member.approvalLimit)
      ? OrderStatus.PENDING_INTERNAL_APPROVAL
      : OrderStatus.AWAITING_FUNDING;
  }

  async createFromQuote(buyerOrgId: string, userId: string, dto: CreateOrderFromQuoteDto) {
    const quote = await this.prisma.quote.findUnique({
      where: { id: dto.quoteId },
      include: { rfq: true, purchaseOrder: { select: { id: true } }, lineItems: { include: { rfqLineItem: true } } },
    });
    if (!quote) throw new NotFoundException('Quote not found.');
    if (quote.rfq.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied for this RFQ quote.');
    if (quote.purchaseOrder) throw new BadRequestException('A Purchase Order already exists for this quote.');
    if (quote.rfq.status === RfqStatus.CANCELED || quote.rfq.status === RfqStatus.AWARDED) {
      throw new BadRequestException('This RFQ is no longer open for award.');
    }

    const setting = await this.prisma.platformSetting.findUnique({ where: { id: 'default' } });
    const discountBps = await resolveSupplierDiscountBps(this.prisma, quote.supplierOrgId);
    const subtotal = roundMoney(Number(quote.subtotal));
    const shippingCost = roundMoney(Number(quote.shippingCost));
    const vatAmount = roundMoney(Number(quote.vatAmount));
    const { platformFee, escrowAmount } = computePoFinancials(subtotal, shippingCost, vatAmount, setting?.commissionTiers, discountBps);
    const status = await this.resolveInitialStatus(buyerOrgId, userId, escrowAmount);
    const milestones = buildDefaultPoMilestones(
      escrowAmount,
      setting
        ? {
            advance: setting.milestoneAdvancePercent,
            dispatch: setting.milestoneDispatchPercent,
            grn: setting.milestoneGrnPercent,
          }
        : undefined,
    );

    return this.prisma.$transaction(async (tx) => {
      const po = await tx.purchaseOrder.create({
        data: {
          poNumber: this.nextPoNumber(),
          rfqId: quote.rfqId, quoteId: quote.id, buyerOrgId, supplierOrgId: quote.supplierOrgId,
          createdByUserId: userId, approvedByUserId: status === OrderStatus.AWAITING_FUNDING ? userId : null,
          subtotal, vatAmount, shippingCost, platformFee, escrowAmount,
          paymentMethod: dto.paymentMethod ?? OrderPaymentMethod.SSLCOMMERZ,
          status, incoterms: quote.rfq.incoterms, deliveryCity: quote.rfq.deliveryCity, deliveryAddress: quote.rfq.deliveryAddress,
          lineItems: {
            create: quote.lineItems.map((ql) => ({
              productId: ql.rfqLineItem.productId, itemName: ql.rfqLineItem.itemName, skuOrPartNo: ql.rfqLineItem.skuOrPartNo,
              quantity: ql.rfqLineItem.quantity, unitOfMeasure: ql.rfqLineItem.unitOfMeasure,
              unitPrice: Number(ql.unitPrice), taxPercent: Number(quote.vatPercent), lineTotal: Number(ql.lineTotal),
            })),
          },
          milestones: { create: milestones },
        },
        include: { lineItems: true, milestones: true },
      });

      await tx.quote.update({ where: { id: quote.id }, data: { status: QuoteStatus.ACCEPTED } });
      await tx.quote.updateMany({ where: { rfqId: quote.rfqId, id: { not: quote.id } }, data: { status: QuoteStatus.REJECTED } });
      await tx.rfq.update({ where: { id: quote.rfqId }, data: { status: RfqStatus.AWARDED } });
      return po;
    });
  }

  async createDirectOrder(buyerOrgId: string, userId: string, dto: CreateDirectOrderDto) {
    const product = await this.prisma.catalogProduct.findUnique({
      where: { id: dto.productId },
      include: { priceTiers: { orderBy: { minQty: 'asc' } } },
    });
    if (!product || !product.isActive) throw new NotFoundException('Active catalog product not found.');
    if (product.organizationId === buyerOrgId) throw new BadRequestException('Cannot issue PO to your own organization.');
    if (dto.quantity < product.moq) throw new BadRequestException(`Minimum order quantity is ${product.moq}.`);

    const tiers = product.priceTiers.map((t) => ({ minQty: t.minQty, maxQty: t.maxQty, unitPrice: Number(t.unitPrice) }));
    const pricing = calculateTierBreakdown(dto.quantity, tiers);
    const setting = await this.prisma.platformSetting.findUnique({ where: { id: 'default' } });
    const discountBps = await resolveSupplierDiscountBps(this.prisma, product.organizationId);
    const { platformFee, escrowAmount } = computePoFinancials(pricing.subtotal, 0, 0, setting?.commissionTiers, discountBps);
    const status = await this.resolveInitialStatus(buyerOrgId, userId, escrowAmount);
    const milestones = buildDefaultPoMilestones(
      escrowAmount,
      setting
        ? {
            advance: setting.milestoneAdvancePercent,
            dispatch: setting.milestoneDispatchPercent,
            grn: setting.milestoneGrnPercent,
          }
        : undefined,
    );

    return this.prisma.purchaseOrder.create({
      data: {
        poNumber: this.nextPoNumber(),
        productId: product.id, buyerOrgId, supplierOrgId: product.organizationId,
        createdByUserId: userId, approvedByUserId: status === OrderStatus.AWAITING_FUNDING ? userId : null,
        subtotal: pricing.subtotal, vatAmount: 0, shippingCost: 0, platformFee, escrowAmount,
        paymentMethod: dto.paymentMethod ?? OrderPaymentMethod.SSLCOMMERZ,
        status, incoterms: dto.incoterms ?? product.incoterms, deliveryCity: dto.deliveryCity.trim(), deliveryAddress: dto.deliveryAddress.trim(),
        lineItems: { create: [{ productId: product.id, itemName: product.title, skuOrPartNo: product.sku, quantity: dto.quantity, unitOfMeasure: product.unitOfMeasure, unitPrice: pricing.unitPrice, taxPercent: 0, lineTotal: pricing.subtotal }] },
        milestones: { create: milestones },
      },
      include: { lineItems: true, milestones: true },
    });
  }
}
