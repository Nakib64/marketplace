import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { MilestoneStatus, MilestoneTrigger, OrderStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateShipmentDto } from '../dto/order-fulfillment.dto.js';

@Injectable()
export class OrderFulfillmentSubService {
  constructor(private readonly prisma: PrismaService) {}

  async listOrganizationOrders(orgId: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { OR: [{ buyerOrgId: orgId }, { supplierOrgId: orgId }] },
      orderBy: { createdAt: 'desc' },
      include: {
        buyerOrg: { select: { id: true, slug: true, legalName: true, tradeName: true } },
        supplierOrg: { select: { id: true, slug: true, legalName: true, tradeName: true } },
        _count: { select: { lineItems: true, shipments: true, grns: true } },
      },
    });
  }

  async listPendingApprovals(buyerOrgId: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { buyerOrgId, status: OrderStatus.PENDING_INTERNAL_APPROVAL },
      orderBy: { createdAt: 'asc' },
      include: {
        supplierOrg: { select: { id: true, legalName: true, tradeName: true } },
        createdByUser: { select: { id: true, email: true } },
        lineItems: true,
      },
    });
  }

  async approveInternalOrder(buyerOrgId: string, approverUserId: string, poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({ where: { id: poId } });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.buyerOrgId !== buyerOrgId) throw new ForbiddenException('Access denied.');
    if (po.status !== OrderStatus.PENDING_INTERNAL_APPROVAL) {
      throw new BadRequestException('Purchase Order does not require internal approval.');
    }
    return this.prisma.purchaseOrder.update({
      where: { id: poId },
      data: { status: OrderStatus.AWAITING_FUNDING, approvedByUserId: approverUserId },
    });
  }

  async getOrderDetail(orgId: string, poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: {
        buyerOrg: { select: { id: true, slug: true, legalName: true, tradeName: true, binVatNumber: true, city: true } },
        supplierOrg: { select: { id: true, slug: true, legalName: true, tradeName: true, binVatNumber: true, city: true } },
        lineItems: true,
        milestones: { orderBy: { sequence: 'asc' } },
        depositProofs: { orderBy: { createdAt: 'desc' } },
        shipments: { orderBy: { dispatchedAt: 'desc' } },
        grns: { orderBy: { createdAt: 'desc' } },
        invoices: true,
      },
    });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.buyerOrgId !== orgId && po.supplierOrgId !== orgId) {
      throw new ForbiddenException('Access denied for this Purchase Order.');
    }
    return po;
  }

  async startProduction(supplierOrgId: string, poId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({ where: { id: poId } });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.supplierOrgId !== supplierOrgId) throw new ForbiddenException('Only supplier organization can start production.');
    if (po.status !== OrderStatus.FUNDED) throw new BadRequestException('PO must be funded before production.');
    return this.prisma.purchaseOrder.update({ where: { id: poId }, data: { status: OrderStatus.IN_PRODUCTION } });
  }

  async logShipment(supplierOrgId: string, poId: string, dto: CreateShipmentDto) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id: poId },
      include: { milestones: true },
    });
    if (!po) throw new NotFoundException('Purchase Order not found.');
    if (po.supplierOrgId !== supplierOrgId) throw new ForbiddenException('Only assigned supplier can dispatch shipments.');
    const allowed: OrderStatus[] = [OrderStatus.FUNDED, OrderStatus.IN_PRODUCTION, OrderStatus.PARTIALLY_RECEIVED];
    if (!allowed.includes(po.status)) {
      throw new BadRequestException(`Cannot dispatch shipment while PO status is ${po.status}.`);
    }

    return this.prisma.$transaction(async (tx) => {
      const shipment = await tx.shipment.create({
        data: {
          poId,
          carrierName: dto.carrierName.trim(),
          trackingNumber: dto.trackingNumber.trim(),
          vehicleOrWaybill: dto.vehicleOrWaybill?.trim() || null,
          challanUrl: dto.challanUrl || null,
          estimatedArrival: dto.estimatedArrival ? new Date(dto.estimatedArrival) : null,
          packagePhotos: dto.packagePhotos || [],
        },
      });

      await tx.purchaseOrder.update({ where: { id: poId }, data: { status: OrderStatus.DISPATCHED } });
      await tx.poMilestone.updateMany({
        where: { poId, triggerType: MilestoneTrigger.ON_DISPATCH, status: MilestoneStatus.LOCKED },
        data: { status: MilestoneStatus.ELIGIBLE },
      });
      return shipment;
    });
  }
}
