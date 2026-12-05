import { ForbiddenException } from '@nestjs/common';
import { GovernanceActionStatus, WithdrawalStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { computeAuditEntryHash } from '../audit/services/audit-logger.service.js';
import { AdminGovernanceService } from './admin-governance.service.js';
import { AuditChainSubService } from './audit-chain-sub.service.js';

describe('AdminGovernanceModule (4-Eyes & Audit Hash Chain)', () => {
  it('blocks maker admin from self-approving their own request', async () => {
    const prisma: any = {
      adminActionRequest: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'req-1',
          makerAdminId: 'admin-1',
          status: GovernanceActionStatus.PENDING,
          actionType: 'PAYOUT_APPROVAL',
          targetType: 'WITHDRAWAL',
          targetId: 'w-1',
        }),
      },
    };
    const svc = new AdminGovernanceService(prisma, { logAction: vi.fn() } as any);

    await expect(svc.resolveActionRequest('admin-1', 'req-1', true)).rejects.toThrow(ForbiddenException);
  });

  it('executes payout approval when distinct checker admin signs off', async () => {
    const withdrawalUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
    const reqUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
    const prisma: any = {
      adminActionRequest: {
        findUnique: vi
          .fn()
          .mockResolvedValueOnce({ id: 'req-1', makerAdminId: 'admin-1', status: GovernanceActionStatus.PENDING, actionType: 'PAYOUT_APPROVAL', targetType: 'WITHDRAWAL', targetId: 'w-1' })
          .mockResolvedValueOnce({ id: 'req-1', status: GovernanceActionStatus.APPROVED, checkerAdminId: 'admin-2' }),
      },
      $transaction: vi.fn((cb: any) =>
        cb({
          adminActionRequest: { updateMany: reqUpdateMany, findUnique: prisma.adminActionRequest.findUnique },
          withdrawal: { updateMany: withdrawalUpdateMany },
        }),
      ),
    };
    const svc = new AdminGovernanceService(prisma, { logAction: vi.fn().mockResolvedValue(undefined) } as any);

    const res = await svc.resolveActionRequest('admin-2', 'req-1', true, 'Verified bank details');
    expect(res?.status).toBe(GovernanceActionStatus.APPROVED);
    expect(withdrawalUpdateMany).toHaveBeenCalledWith({
      where: { id: 'w-1', status: WithdrawalStatus.PENDING },
      data: { status: WithdrawalStatus.APPROVED },
    });
  });

  it('verifies valid cryptographic audit chain and detects out-of-band row tampering', async () => {
    const e1 = computeAuditEntryHash('GENESIS', { adminId: 'a1', action: 'KYB_VERIFY', targetType: 'ORG', targetId: 'o1', details: 'ok' });
    const e2 = computeAuditEntryHash(e1, { adminId: 'a2', action: 'PAYOUT_APPROVED', targetType: 'WITHDRAWAL', targetId: 'w1', details: 'paid' });

    const validSub = new AuditChainSubService({
      auditLog: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'log-1', adminId: 'a1', action: 'KYB_VERIFY', targetType: 'ORG', targetId: 'o1', details: 'ok', prevHash: 'GENESIS', entryHash: e1 },
          { id: 'log-2', adminId: 'a2', action: 'PAYOUT_APPROVED', targetType: 'WITHDRAWAL', targetId: 'w1', details: 'paid', prevHash: e1, entryHash: e2 },
        ]),
      },
    } as any);
    expect((await validSub.verifyAuditChain()).valid).toBe(true);

    const tamperedSub = new AuditChainSubService({
      auditLog: {
        findMany: vi.fn().mockResolvedValue([
          { id: 'log-1', adminId: 'a1', action: 'KYB_VERIFY', targetType: 'ORG', targetId: 'o1', details: 'ok', prevHash: 'GENESIS', entryHash: e1 },
          { id: 'log-2', adminId: 'a2', action: 'TAMPERED', targetType: 'WITHDRAWAL', targetId: 'w1', details: 'paid', prevHash: e1, entryHash: e2 },
        ]),
      },
    } as any);
    const bad = await tamperedSub.verifyAuditChain();
    expect(bad.valid).toBe(false);
    expect(bad.brokenLogId).toBe('log-2');
  });
});
