import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContractStatus, JobStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ContractLifecycleSubService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Freelancer submits completed work for review atomically.
   */
  async submitWork(freelancerId: string, contractId: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contract) {
      throw new NotFoundException('Contract not found.');
    }
    if (contract.freelancerId !== freelancerId) {
      throw new ForbiddenException('You are not authorized to submit work for this contract.');
    }
    if (contract.status !== ContractStatus.FUNDED) {
      throw new BadRequestException(`Cannot submit work for contract in ${contract.status} status.`);
    }

    const updated = await this.prisma.contract.updateMany({
      where: {
        id: contractId,
        freelancerId,
        status: ContractStatus.FUNDED,
      },
      data: { status: ContractStatus.PENDING_APPROVAL },
    });

    if (updated.count === 0) {
      throw new ConflictException('Contract status changed concurrently.');
    }

    return await this.prisma.contract.findUnique({ where: { id: contractId } });
  }

  /**
   * Client approves work atomically, releasing net payout once to Freelancer.
   */
  async approveWork(clientId: string, contractId: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contract) {
      throw new NotFoundException('Contract not found.');
    }
    if (contract.clientId !== clientId) {
      throw new ForbiddenException('You are not authorized to approve work for this contract.');
    }
    if (contract.status !== ContractStatus.PENDING_APPROVAL) {
      throw new BadRequestException('Contract is not pending approval.');
    }

    const escrowAmount = Number(contract.escrowAmount);
    const platformFee = Number(contract.platformFee);
    const netPayout = Number((escrowAmount - platformFee).toFixed(2));

    return await this.prisma.$transaction(async (tx) => {
      // Atomic conditional transition guards against concurrent double-approval payouts
      const transition = await tx.contract.updateMany({
        where: {
          id: contractId,
          clientId,
          status: ContractStatus.PENDING_APPROVAL,
        },
        data: { status: ContractStatus.COMPLETED },
      });

      if (transition.count === 0) {
        throw new ConflictException('Contract has already been approved or updated.');
      }

      await tx.user.update({
        where: { id: contract.freelancerId },
        data: { walletBalance: { increment: netPayout } },
      });

      await tx.freelancerProfile.update({
        where: { userId: contract.freelancerId },
        data: {
          earnings: { increment: netPayout },
          totalProjects: { increment: 1 },
        },
      });

      await tx.clientProfile.update({
        where: { userId: clientId },
        data: { totalSpent: { increment: escrowAmount } },
      });

      await tx.job.update({
        where: { id: contract.jobId },
        data: { status: JobStatus.COMPLETED },
      });

      return await tx.contract.findUnique({ where: { id: contractId } });
    });
  }

  /**
   * Flags a contract as DISPUTED atomically.
   */
  async disputeContract(userId: string, contractId: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { id: contractId },
    });

    if (!contract) {
      throw new NotFoundException('Contract not found.');
    }
    if (contract.clientId !== userId && contract.freelancerId !== userId) {
      throw new ForbiddenException('You are not a participant in this contract.');
    }
    if (
      contract.status !== ContractStatus.FUNDED &&
      contract.status !== ContractStatus.PENDING_APPROVAL
    ) {
      throw new BadRequestException(`Cannot dispute contract in ${contract.status} status.`);
    }

    const updated = await this.prisma.contract.updateMany({
      where: {
        id: contractId,
        status: { in: [ContractStatus.FUNDED, ContractStatus.PENDING_APPROVAL] },
      },
      data: { status: ContractStatus.DISPUTED },
    });

    if (updated.count === 0) {
      throw new ConflictException('Contract status changed concurrently.');
    }

    return await this.prisma.contract.findUnique({ where: { id: contractId } });
  }
}
