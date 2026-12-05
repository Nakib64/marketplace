import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { AdminRole, GovernanceActionStatus, WithdrawalStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditLoggerService } from '../audit/services/audit-logger.service.js';

@Injectable()
export class AdminGovernanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  listActionRequests(status?: GovernanceActionStatus) {
    return this.prisma.adminActionRequest.findMany({
      where: status ? { status } : undefined,
      include: {
        makerAdmin: { select: { id: true, name: true, email: true, role: true } },
        checkerAdmin: { select: { id: true, name: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    });
  }

  async createActionRequest(
    makerAdminId: string,
    dto: { actionType: string; targetType: string; targetId: string; amount?: number; payload?: Record<string, unknown>; reason?: string },
  ) {
    const created = await this.prisma.adminActionRequest.create({
      data: {
        actionType: dto.actionType,
        targetType: dto.targetType,
        targetId: dto.targetId,
        amount: dto.amount ?? null,
        payload: (dto.payload ?? {}) as any,
        makerAdminId,
        reason: dto.reason,
      },
    });
    await this.auditLogger.logAction({
      adminId: makerAdminId,
      action: 'GOVERNANCE_REQUEST_CREATED',
      targetType: dto.targetType,
      targetId: dto.targetId,
      details: `${dto.actionType} queued for 4-eyes sign-off`,
    });
    return created;
  }

  async maybeQueueHighValuePayout(makerAdminId: string, withdrawalId: string) {
    const setting = await (this.prisma.platformSetting as any)?.findUnique?.({ where: { id: 'default' } });
    const threshold = Number(setting?.highValuePayoutThreshold ?? process.env.HIGH_VALUE_PAYOUT_THRESHOLD ?? 25000);
    const withdrawal = await this.prisma.withdrawal.findUnique({ where: { id: withdrawalId } });
    if (!withdrawal || withdrawal.status !== WithdrawalStatus.PENDING || Number(withdrawal.amount) <= threshold) {
      return null;
    }
    const approversCount = await this.prisma.admin.count({
      where: { isActive: true, role: { in: [AdminRole.SUPER_ADMIN, AdminRole.ADMIN] } },
    });
    if (approversCount < 2) return null;

    const actionRequest = await this.createActionRequest(makerAdminId, {
      actionType: 'PAYOUT_APPROVAL',
      targetType: 'WITHDRAWAL',
      targetId: withdrawalId,
      amount: Number(withdrawal.amount),
      reason: `High-value payout (> BDT ${threshold.toLocaleString()}) requires second-admin sign-off`,
    });
    return { requiresDualApproval: true, actionRequest };
  }

  async resolveActionRequest(checkerAdminId: string, requestId: string, approve: boolean, reason?: string) {
    const req = await this.prisma.adminActionRequest.findUnique({ where: { id: requestId } });
    if (!req) throw new NotFoundException('Governance action request not found.');
    if (req.status !== GovernanceActionStatus.PENDING) {
      throw new BadRequestException('Governance request has already been resolved.');
    }
    if (req.makerAdminId === checkerAdminId) {
      throw new ForbiddenException('Dual-control violation: maker admin cannot self-approve their own request.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const claim = await tx.adminActionRequest.updateMany({
        where: { id: requestId, status: GovernanceActionStatus.PENDING },
        data: {
          status: approve ? GovernanceActionStatus.APPROVED : GovernanceActionStatus.REJECTED,
          checkerAdminId,
          reason: reason || req.reason,
          resolvedAt: new Date(),
        },
      });
      if (claim.count === 0) throw new BadRequestException('Request resolved concurrently.');

      if (approve && req.actionType === 'PAYOUT_APPROVAL') {
        await tx.withdrawal.updateMany({
          where: { id: req.targetId, status: WithdrawalStatus.PENDING },
          data: { status: WithdrawalStatus.APPROVED },
        });
      }
      return tx.adminActionRequest.findUnique({ where: { id: requestId } });
    });

    await this.auditLogger.logAction({
      adminId: checkerAdminId,
      action: approve ? 'GOVERNANCE_REQUEST_APPROVED' : 'GOVERNANCE_REQUEST_REJECTED',
      targetType: req.targetType,
      targetId: req.targetId,
      details: reason || `Checker resolved ${req.actionType}`,
    });
    return updated;
  }
}
