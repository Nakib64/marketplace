import { BadRequestException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { OrderFormationSubService } from './services/order-formation-sub.service.js';
import { OrderGrnSubService } from './services/order-grn-sub.service.js';
import { buildDefaultPoMilestones, computePoFinancials } from './utils/commission-tier.util.js';
import { buildOrderDocumentPdf } from './utils/order-pdf.util.js';

describe('OrdersModule financials, approval limit & partial GRN release', () => {
  it('computes tiered B2B commission brackets and exact zero-drift milestone splits', () => {
    const small = computePoFinancials(8_000, 200, 0);
    expect(small.rate).toBe(5);
    expect(small.platformFee).toBe(400);
    expect(small.escrowAmount).toBe(8_200);

    const mid = computePoFinancials(50_000, 0, 0);
    expect(mid.rate).toBe(3.5);
    expect(mid.platformFee).toBe(1_750);

    const milestones = buildDefaultPoMilestones(10_000.01);
    const sum = Math.round(milestones.reduce((s, m) => s + m.amount, 0) * 100) / 100;
    expect(sum).toBe(10_000.01);
  });

  it('routes direct catalog PO above member approvalLimit into PENDING_INTERNAL_APPROVAL', async () => {
    const prisma: any = {
      catalogProduct: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'prod-1', organizationId: 'org-sup', isActive: true, moq: 100, incoterms: 'EXW', title: 'Kraft Box', sku: 'K-1', unitOfMeasure: 'pc',
          priceTiers: [{ minQty: 100, maxQty: null, unitPrice: 100 }],
        }),
      },
      platformSetting: { findUnique: vi.fn().mockResolvedValue(null) },
      organizationMember: { findUnique: vi.fn().mockResolvedValue({ approvalLimit: 5000 }) },
      purchaseOrder: { create: vi.fn().mockImplementation(({ data }) => Promise.resolve(data)) },
    };

    const formation = new OrderFormationSubService(prisma);
    const po = await formation.createDirectOrder('org-buy', 'u-1', {
      productId: 'prod-1', quantity: 200, deliveryCity: 'Chicago, IL', deliveryAddress: '1400 Industrial Pkwy',
    });
    expect(po.status).toBe(OrderStatus.PENDING_INTERNAL_APPROVAL);
    expect(po.subtotal).toBe(20_000);
  });

  it('releases proportional net milestone funds across partial and final GRNs with zero paisa drift', async () => {
    const orgUpdate = vi.fn().mockResolvedValue({});
    const poUpdate = vi.fn().mockResolvedValue({});
    const prisma: any = {
      purchaseOrder: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'po-1', buyerOrgId: 'org-buy', supplierOrgId: 'org-sup', status: OrderStatus.DISPATCHED,
          escrowAmount: 10_000, platformFee: 500, releasedAmount: 3000,
          lineItems: [{ quantity: 100 }],
          milestones: [{ id: 'm1', status: 'RELEASED' }, { id: 'm2', status: 'LOCKED' }],
          grns: [],
        }),
      },
      $transaction: async (fn: any) =>
        fn({
          goodsReceiptNote: { create: vi.fn().mockResolvedValue({ id: 'grn-1' }) },
          organization: { update: orgUpdate },
          poMilestone: { updateMany: vi.fn().mockResolvedValue({}) },
          purchaseOrder: { update: poUpdate },
        }),
    };

    const grnService = new OrderGrnSubService(prisma);
    const res = await grnService.submitGrn('org-buy', 'u-buy', 'po-1', { acceptedQty: 100, rejectedQty: 0 });
    expect(res.releasedGross).toBe(7000);
    expect(res.releasedNet).toBe(6650);
    expect(res.orderStatus).toBe(OrderStatus.COMPLETED);
    expect(orgUpdate).toHaveBeenCalled();
  });

  it('rejects empty GRN and generates valid PO/Invoice PDF buffers', async () => {
    const grnService = new OrderGrnSubService({} as any);
    await expect(
      grnService.submitGrn('org-buy', 'u-1', 'po-1', { acceptedQty: 0, rejectedQty: 0 }),
    ).rejects.toThrow(BadRequestException);

    const pdf = buildOrderDocumentPdf({
      docTitle: 'COMMERCIAL / VAT INVOICE', docNumber: 'INV-1', poNumber: 'PO-1', buyerName: 'Buyer Corp',
      supplierName: 'Supplier Inc', incoterms: 'EXW', deliveryAddress: 'Chicago, IL',
      subtotal: 1000, shippingCost: 100, vatAmount: 50, totalAmount: 1150, status: 'FUNDED',
      lines: [{ itemName: 'Box', quantity: 10, unitOfMeasure: 'pc', unitPrice: 100, lineTotal: 1000 }],
    });
    expect(pdf.subarray(0, 8).toString('utf8')).toBe('%PDF-1.4');
  });
});
