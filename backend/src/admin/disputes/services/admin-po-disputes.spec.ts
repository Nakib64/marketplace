import { BadRequestException } from '@nestjs/common';
import { MilestoneStatus, OrderStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { AdminPoDisputesSubService } from './admin-po-disputes-sub.service.js';

describe('AdminPoDisputesSubService', () => {
  const auditLogger = { logAction: vi.fn().mockResolvedValue(undefined) } as any;

  it('arbitrates a SPLIT verdict by crediting supplier net and refunding buyer remainder', async () => {
    const orgUpdate = vi.fn().mockResolvedValue({});
    const poUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
    const milestoneUpdateMany = vi.fn().mockResolvedValue({ count: 2 });

    const prisma = {
      purchaseOrder: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'po-1',
          buyerOrgId: 'buyer-org',
          supplierOrgId: 'supplier-org',
          status: OrderStatus.DISPUTED,
          escrowAmount: 10000,
          platformFee: 500, // 5% fee
          releasedAmount: 0,
        }),
      },
      $transaction: vi.fn((cb: any) =>
        cb({
          purchaseOrder: { updateMany: poUpdateMany },
          organization: { update: orgUpdate },
          poMilestone: { updateMany: milestoneUpdateMany },
        }),
      ),
    } as any;

    const svc = new AdminPoDisputesSubService(prisma, auditLogger);
    const res = await svc.resolveOrderDispute('admin-1', 'po-1', 'SPLIT', 60, 'Partial delivery');

    // 60% of 10000 = 6000 gross; less 5% fee = 5700 net to supplier; 4000 refund to buyer
    expect(res.supplierNet).toBe(5700);
    expect(res.buyerRefundGross).toBe(4000);
    expect(res.finalStatus).toBe(OrderStatus.COMPLETED);
    expect(orgUpdate).toHaveBeenCalledWith({
      where: { id: 'supplier-org' },
      data: { walletBalance: { increment: 5700 } },
    });
    expect(orgUpdate).toHaveBeenCalledWith({
      where: { id: 'buyer-org' },
      data: { walletBalance: { increment: 4000 } },
    });
    expect(milestoneUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: MilestoneStatus.RELEASED }),
      }),
    );
  });

  it('rejects arbitration when order is not DISPUTED', async () => {
    const prisma = {
      purchaseOrder: {
        findUnique: vi.fn().mockResolvedValue({ id: 'po-1', status: OrderStatus.FUNDED }),
      },
    } as any;
    const svc = new AdminPoDisputesSubService(prisma, auditLogger);

    await expect(svc.resolveOrderDispute('admin-1', 'po-1', 'REFUND')).rejects.toThrow(
      BadRequestException,
    );
  });
});
