import { Injectable, NotFoundException } from '@nestjs/common';
import { KybDocStatus, KybStatus } from '@prisma/client';
import { AuditLoggerService } from '../audit/services/audit-logger.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AdminKybService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  async getKybQueue(status?: KybStatus) {
    return this.prisma.organization.findMany({
      where: status ? { kybStatus: status } : undefined,
      orderBy: [{ kybStatus: 'asc' }, { updatedAt: 'desc' }],
      include: {
        kybDocuments: { orderBy: { createdAt: 'desc' } },
        bankAccounts: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] },
        _count: { select: { members: true, catalogProducts: true } },
      },
      take: 100,
    });
  }

  async verifyOrganization(adminId: string, orgId: string, approve: boolean, reason?: string) {
    const org = await this.prisma.organization.findUnique({ where: { id: orgId } });
    if (!org) throw new NotFoundException('Organization not found.');

    const nextStatus = approve ? KybStatus.VERIFIED : KybStatus.REJECTED;
    const updated = await this.prisma.$transaction(async (tx) => {
      const savedOrg = await tx.organization.update({
        where: { id: orgId },
        data: {
          kybStatus: nextStatus,
          kybRejectionReason: approve ? null : reason?.trim() || 'Incomplete corporate compliance documents',
        },
      });
      if (approve) {
        await tx.kybDocument.updateMany({
          where: { organizationId: orgId, status: KybDocStatus.PENDING },
          data: { status: KybDocStatus.VERIFIED, reviewedByAdminId: adminId },
        });
      }
      return savedOrg;
    });

    await this.auditLogger.logAction({
      adminId,
      action: approve ? 'KYB_ORG_VERIFIED' : 'KYB_ORG_REJECTED',
      targetType: 'ORGANIZATION',
      targetId: orgId,
      details: reason || `KYB status set to ${nextStatus}`,
    });
    return updated;
  }

  async verifyDocument(adminId: string, docId: string, approve: boolean, reason?: string) {
    const doc = await this.prisma.kybDocument.findUnique({ where: { id: docId } });
    if (!doc) throw new NotFoundException('KYB document not found.');

    const updated = await this.prisma.kybDocument.update({
      where: { id: docId },
      data: {
        status: approve ? KybDocStatus.VERIFIED : KybDocStatus.REJECTED,
        rejectionReason: approve ? null : reason?.trim() || 'Document illegible or expired',
        reviewedByAdminId: adminId,
      },
    });
    await this.auditLogger.logAction({
      adminId,
      action: approve ? 'KYB_DOC_VERIFIED' : 'KYB_DOC_REJECTED',
      targetType: 'KYB_DOCUMENT',
      targetId: docId,
      details: reason,
    });
    return updated;
  }

  async verifyBankAccount(adminId: string, bankId: string, approve: boolean) {
    const bank = await this.prisma.bankAccount.findUnique({ where: { id: bankId } });
    if (!bank) throw new NotFoundException('Bank account not found.');
    const updated = await this.prisma.bankAccount.update({
      where: { id: bankId },
      data: { isVerified: approve },
    });
    await this.auditLogger.logAction({
      adminId,
      action: approve ? 'BANK_ACCOUNT_VERIFIED' : 'BANK_ACCOUNT_UNVERIFIED',
      targetType: 'BANK_ACCOUNT',
      targetId: bankId,
    });
    return updated;
  }
}
