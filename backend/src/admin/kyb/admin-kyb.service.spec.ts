import { NotFoundException } from '@nestjs/common';
import { KybDocStatus, KybStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { AdminKybService } from './admin-kyb.service.js';

describe('AdminKybService', () => {
  const auditLogger = { logAction: vi.fn().mockResolvedValue(undefined) } as any;

  it('approving an organization verifies org and marks pending KYB documents verified', async () => {
    const orgUpdate = vi.fn().mockResolvedValue({ id: 'org-1', kybStatus: KybStatus.VERIFIED });
    const docUpdateMany = vi.fn().mockResolvedValue({ count: 2 });
    const prisma = {
      organization: { findUnique: vi.fn().mockResolvedValue({ id: 'org-1' }) },
      $transaction: vi.fn((cb: any) =>
        cb({
          organization: { update: orgUpdate },
          kybDocument: { updateMany: docUpdateMany },
        }),
      ),
    } as any;

    const svc = new AdminKybService(prisma, auditLogger);
    const res = await svc.verifyOrganization('admin-1', 'org-1', true);

    expect(res.kybStatus).toBe(KybStatus.VERIFIED);
    expect(orgUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { kybStatus: KybStatus.VERIFIED, kybRejectionReason: null },
      }),
    );
    expect(docUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { organizationId: 'org-1', status: KybDocStatus.PENDING },
        data: { status: KybDocStatus.VERIFIED, reviewedByAdminId: 'admin-1' },
      }),
    );
    expect(auditLogger.logAction).toHaveBeenCalled();
  });

  it('throws NotFoundException when rejecting an unknown organization', async () => {
    const prisma = { organization: { findUnique: vi.fn().mockResolvedValue(null) } } as any;
    const svc = new AdminKybService(prisma, auditLogger);

    await expect(svc.verifyOrganization('admin-1', 'missing', false, 'Bad BIN')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('verifies corporate bank account and records audit log', async () => {
    const prisma = {
      bankAccount: {
        findUnique: vi.fn().mockResolvedValue({ id: 'bank-1' }),
        update: vi.fn().mockResolvedValue({ id: 'bank-1', isVerified: true }),
      },
    } as any;
    const svc = new AdminKybService(prisma, auditLogger);

    const res = await svc.verifyBankAccount('admin-1', 'bank-1', true);
    expect(res.isVerified).toBe(true);
    expect(auditLogger.logAction).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'BANK_ACCOUNT_VERIFIED', targetId: 'bank-1' }),
    );
  });
});
