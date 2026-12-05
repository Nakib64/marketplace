import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContractStatus, JobStatus, WithdrawalStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateRefundDto } from '../dto/create-refund.dto.js';
import { RequestWithdrawalDto } from '../dto/request-withdrawal.dto.js';
import { WithdrawalQueryDto } from '../dto/withdrawal-query.dto.js';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retrieves current wallet balance and bounded recent history for the authenticated user.
   */
  async getWalletBalance(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        walletBalance: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const [withdrawals, refunds] = await Promise.all([
      this.prisma.withdrawal.findMany({
        where: { freelancerId: userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      this.prisma.refund.findMany({
        where: { clientId: userId },
        include: {
          contract: {
            select: {
              id: true,
              jobId: true,
              job: { select: { id: true, title: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
    ]);

    return {
      walletBalance: Number(user.walletBalance),
      withdrawals,
      refunds,
    };
  }

  /**
   * Submits a withdrawal request with an atomic conditional balance guard inside $transaction.
   */
  async requestWithdrawal(freelancerId: string, dto: RequestWithdrawalDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: freelancerId },
      select: { id: true, walletBalance: true },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (Number(user.walletBalance) < dto.amount) {
      throw new BadRequestException('Insufficient wallet balance for this withdrawal.');
    }

    return await this.prisma.$transaction(async (tx) => {
      // Atomic conditional balance deduction prevents concurrent double-withdrawals
      const deducted = await tx.user.updateMany({
        where: {
          id: freelancerId,
          walletBalance: { gte: dto.amount },
        },
        data: { walletBalance: { decrement: dto.amount } },
      });

      if (deducted.count === 0) {
        throw new BadRequestException('Insufficient wallet balance for this withdrawal.');
      }

      const withdrawal = await tx.withdrawal.create({
        data: {
          freelancerId,
          amount: dto.amount,
          method: dto.method,
          accountNumber: dto.accountNumber,
          status: WithdrawalStatus.PENDING,
        },
      });

      return {
        message: 'Withdrawal request submitted successfully.',
        withdrawal,
      };
    });
  }

  /**
   * Lists withdrawal requests for admin with optional status filter.
   */
  async getAdminWithdrawals(query: WithdrawalQueryDto) {
    return await this.prisma.withdrawal.findMany({
      where: query.status ? { status: query.status } : {},
      include: {
        freelancer: {
          select: {
            id: true,
            email: true,
          },
        },
        organization: {
          select: {
            id: true,
            legalName: true,
            tradeName: true,
          },
        },
        bankAccount: {
          select: {
            id: true,
            bankName: true,
            branchName: true,
            accountNumber: true,
            accountTitle: true,
            routingNumber: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  /**
   * Admin marks a withdrawal request as APPROVED atomically once funds are sent.
   */
  async approveWithdrawal(withdrawalId: string) {
    return await this.prisma.$transaction(async (tx) => {
      const updated = await tx.withdrawal.updateMany({
        where: {
          id: withdrawalId,
          status: WithdrawalStatus.PENDING,
        },
        data: { status: WithdrawalStatus.APPROVED },
      });

      if (updated.count === 0) {
        const existing = await tx.withdrawal.findUnique({
          where: { id: withdrawalId },
        });
        if (!existing) {
          throw new NotFoundException('Withdrawal request not found.');
        }
        throw new BadRequestException('Only pending withdrawal requests can be approved.');
      }

      return await tx.withdrawal.findUnique({ where: { id: withdrawalId } });
    });
  }

  /**
   * Admin rejects a withdrawal request and transactionally refunds the amount once.
   */
  async rejectWithdrawal(withdrawalId: string) {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
    });

    if (!withdrawal) {
      throw new NotFoundException('Withdrawal request not found.');
    }
    if (withdrawal.status !== WithdrawalStatus.PENDING) {
      throw new BadRequestException('Only pending withdrawal requests can be rejected.');
    }

    return await this.prisma.$transaction(async (tx) => {
      const updated = await tx.withdrawal.updateMany({
        where: {
          id: withdrawalId,
          status: WithdrawalStatus.PENDING,
        },
        data: { status: WithdrawalStatus.REJECTED },
      });

      if (updated.count === 0) {
        throw new ConflictException('Withdrawal request has already been processed.');
      }

      if (withdrawal.organizationId) {
        await tx.organization.update({
          where: { id: withdrawal.organizationId },
          data: { walletBalance: { increment: withdrawal.amount } },
        });
      } else {
        await tx.user.update({
          where: { id: withdrawal.freelancerId },
          data: { walletBalance: { increment: withdrawal.amount } },
        });
      }

      const updatedWithdrawal = await tx.withdrawal.findUnique({
        where: { id: withdrawalId },
      });

      return {
        message: 'Withdrawal rejected and amount refunded to freelancer balance.',
        withdrawal: updatedWithdrawal,
      };
    });
  }

  /**
   * Admin cancels/rejects a funded project atomically and stores a permanent refund record.
   */
  async refundContract(adminId: string, contractId: string, dto: CreateRefundDto) {
    const contract = await this.prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contract) {
      throw new NotFoundException('Contract not found.');
    }
    if (contract.status === ContractStatus.COMPLETED) {
      throw new BadRequestException('Completed contracts cannot be refunded.');
    }
    if (contract.status === ContractStatus.REFUNDED) {
      throw new ConflictException('Contract has already been refunded.');
    }

    const escrowAmount = Number(contract.escrowAmount);

    return await this.prisma.$transaction(async (tx) => {
      const transition = await tx.contract.updateMany({
        where: {
          id: contractId,
          status: { notIn: [ContractStatus.COMPLETED, ContractStatus.REFUNDED] },
        },
        data: { status: ContractStatus.REFUNDED },
      });

      if (transition.count === 0) {
        throw new ConflictException('Contract status changed concurrently and cannot be refunded.');
      }

      await tx.job.update({
        where: { id: contract.jobId },
        data: { status: JobStatus.CANCELED },
      });

      await tx.user.update({
        where: { id: contract.clientId },
        data: { walletBalance: { increment: escrowAmount } },
      });

      const refund = await tx.refund.create({
        data: {
          contractId,
          clientId: contract.clientId,
          amount: escrowAmount,
          reason: dto.reason,
          adminId,
        },
      });

      const updatedContract = await tx.contract.findUnique({
        where: { id: contractId },
      });

      return {
        message: 'Project rejected and escrow refunded to client wallet successfully.',
        refund,
        contract: updatedContract,
      };
    });
  }

  /**
   * Retrieves recent refund records for admin review.
   */
  async getAdminRefunds() {
    return await this.prisma.refund.findMany({
      include: {
        client: {
          select: {
            id: true,
            email: true,
          },
        },
        contract: {
          select: {
            id: true,
            jobId: true,
            escrowAmount: true,
            status: true,
            job: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}
