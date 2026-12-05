import { BadRequestException } from '@nestjs/common';
import { WithdrawalMethod } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { OrgWalletSubService } from './services/org-wallet-sub.service.js';

describe('OrgWalletSubService corporate payout rails', () => {
  it('blocks unverified bank accounts for ACH withdrawals', async () => {
    const prisma: any = {
      bankAccount: { findFirst: vi.fn().mockResolvedValue({ id: 'b1', isVerified: false }) },
    };
    const service = new OrgWalletSubService(prisma);

    await expect(
      service.requestOrganizationPayout('org-1', 'u-1', {
        amount: 2500,
        method: WithdrawalMethod.ACH,
        bankAccountId: 'b1',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('prevents concurrent double-spend via atomic gte balance decrement', async () => {
    const prisma: any = {
      bankAccount: {
        findFirst: vi.fn().mockResolvedValue({ id: 'b1', bankName: 'Column N.A.', accountNumber: '1234', isVerified: true }),
      },
      $transaction: async (fn: any) =>
        fn({
          organization: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
          withdrawal: { create: vi.fn() },
        }),
    };
    const service = new OrgWalletSubService(prisma);

    await expect(
      service.requestOrganizationPayout('org-1', 'u-1', {
        amount: 5000,
        method: WithdrawalMethod.WIRE_TRANSFER,
        bankAccountId: 'b1',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
