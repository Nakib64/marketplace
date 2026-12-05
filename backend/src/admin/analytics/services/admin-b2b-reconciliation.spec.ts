import { describe, expect, it, vi } from 'vitest';
import { AdminB2bReconciliationService } from './admin-b2b-reconciliation.service.js';

describe('AdminB2bReconciliationService', () => {
  it('computes active escrow held and zero variance cleanly', async () => {
    const prisma = {
      purchaseOrder: {
        aggregate: vi
          .fn()
          .mockResolvedValueOnce({ _sum: { escrowAmount: 150000, platformFee: 7500, releasedAmount: 100000 } })
          .mockResolvedValueOnce({ _sum: { escrowAmount: 50000, releasedAmount: 0 } }),
      },
      organization: {
        aggregate: vi.fn().mockResolvedValue({ _sum: { walletBalance: 85000 } }),
        count: vi.fn().mockResolvedValueOnce(12).mockResolvedValueOnce(3),
      },
      escrowDepositProof: {
        count: vi.fn().mockResolvedValue(2),
        aggregate: vi.fn().mockResolvedValue({ _sum: { amount: 150000 } }),
      },
      withdrawal: {
        aggregate: vi.fn().mockResolvedValue({ _sum: { amount: 15000 } }),
      },
      catalogProduct: { count: vi.fn().mockResolvedValue(42) },
      rfq: { count: vi.fn().mockResolvedValue(7) },
    } as any;

    const svc = new AdminB2bReconciliationService(prisma);
    const summary = await svc.getB2bSummary();

    expect(summary).toEqual({
      b2bGmv: 150000,
      b2bPlatformFees: 7500,
      activePoEscrowHeld: 50000,
      organizationWalletTotal: 85000,
      pendingProofsCount: 2,
      verifiedBankInflows: 150000,
      pendingWithdrawalLiabilities: 15000,
      verifiedOrgsCount: 12,
      pendingKybCount: 3,
      activeSkusCount: 42,
      openRfqsCount: 7,
      ledgerVariance: 0,
    });
  });
});
