import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContractStatus, JobStatus, MessageType, ProposalStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RedisService } from '../../redis/redis.service.js';
import { StripeService } from './stripe.service.js';

@Injectable()
export class ContractFormationSubService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly stripeService: StripeService,
    private readonly redis: RedisService,
  ) {}

  /**
   * Retrieves or initializes default platform fee percentage from PlatformSetting table.
   */
  async getPlatformFeePercentage(): Promise<number> {
    const setting = await this.prisma.platformSetting.findUnique({
      where: { id: 'default' },
    });
    if (!setting) {
      const created = await this.prisma.platformSetting.create({
        data: { id: 'default', platformFeePercentage: 5.0 },
      });
      return created.platformFeePercentage;
    }
    return setting.platformFeePercentage;
  }

  /**
   * Updates platform fee percentage (Admin only).
   */
  async updatePlatformFeePercentage(percentage: number) {
    return await this.prisma.platformSetting.upsert({
      where: { id: 'default' },
      update: { platformFeePercentage: percentage },
      create: { id: 'default', platformFeePercentage: percentage },
    });
  }

  private readonly DEFAULT_ENTERPRISE_SETTINGS = {
    // 1. Security & Access
    enforce2FA: true,
    enableSSO: true,
    ssoProvider: 'GOOGLE_WORKSPACE',
    ssoDomain: 'meridian.example.com',
    sessionTimeoutMinutes: 60,
    maxConcurrentSessions: 2,
    ipWhitelistEnabled: false,
    ipWhitelist: '103.204.0.0/16, 127.0.0.1',
    passwordRotationDays: 90,
    failedLoginLockoutThreshold: 5,

    // 2. Escrow, Billing & Gateways (USD & Stripe)
    standardCommissionRate: 5.0,
    highVolumeCommissionRate: 3.5,
    enterpriseCommissionRate: 2.0,
    escrowClearingPeriodDays: 7,
    instantReleaseTopRated: true,
    minWithdrawalAmount: 25,
    maxDailyWithdrawalPerUser: 25000,
    stripeEnabled: true,
    stripePublishableKey: 'pk_test_meridian_usd_escrow_2026',
    stripeSandbox: true,
    stripeConnectEnabled: true,
    achWireEnabled: true,
    disputeArbitrationFee: 45,

    // 3. KYC, AML & Compliance
    requireKycBeforePayout: true,
    kycVerificationLevel: 'ENHANCED',
    amlSinglePayoutThreshold: 5000,
    amlDailyVelocityThreshold: 25000,
    automatedVatWithholding: true,
    vatRatePercentage: 5.0,
    disputeWindowDays: 14,
    dataRetentionYears: 7,
    privacyRightToErasure: true,

    // 4. Notifications, Webhooks & Alerts
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpSenderEmail: 'support@meridian.example.com',
    smsGatewayProvider: 'TWILIO',
    smsOtpEnabled: true,
    outboundWebhooksEnabled: true,
    webhookEndpointUrl: 'https://api.meridian.example.com/v1/webhooks',
    webhookSecret: 'whsec_enterprise_meridian_live_token_7721',
    webhookEvents: ['contract.funded', 'milestone.released', 'payout.approved', 'dispute.opened'],
    slackAlertWebhook: 'https://hooks.slack.com/services/T00/B00/X00',
    slackAlertCriticalThreshold: 'HIGH_SEVERITY_ONLY',
  };

  async getEnterpriseSettings() {
    try {
      const raw = await this.redis.get('enterprise_settings:config');
      if (raw) {
        return { ...this.DEFAULT_ENTERPRISE_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Fallback
    }
    return this.DEFAULT_ENTERPRISE_SETTINGS;
  }

  async updateEnterpriseSettings(payload: any) {
    const current = await this.getEnterpriseSettings();
    const merged = { ...current, ...payload };
    try {
      await this.redis.set('enterprise_settings:config', JSON.stringify(merged));
    } catch {
      // Fallback
    }
    return merged;
  }

  /**
   * Accepts a proposal, creates a contract, and locks client escrow funds.
   */
  async acceptProposal(clientId: string, proposalId: string) {
    const proposal = await this.prisma.proposal.findUnique({
      where: { id: proposalId },
      include: { job: true, freelancer: true },
    });

    if (!proposal) {
      throw new NotFoundException('Proposal not found.');
    }
    if (proposal.job.clientId !== clientId) {
      throw new ForbiddenException('You are not authorized to accept proposals for this job.');
    }
    if (proposal.job.status !== JobStatus.OPEN) {
      throw new BadRequestException('Job is not open for proposal acceptance.');
    }
    if (proposal.status !== ProposalStatus.PENDING) {
      throw new BadRequestException('Proposal is no longer pending.');
    }

    const existingContract = await this.prisma.contract.findUnique({
      where: { proposalId },
    });
    if (existingContract) {
      throw new ConflictException('A contract has already been formed for this proposal.');
    }

    const escrowAmount = Number(proposal.bidAmount);
    const feePercentage = await this.getPlatformFeePercentage();
    const platformFee = Number(((escrowAmount * feePercentage) / 100).toFixed(2));

    const clientUser = await this.prisma.user.findUnique({
      where: { id: clientId },
    });

    if (!clientUser) {
      throw new NotFoundException('Client user record not found.');
    }

    const clientBalance = Number(clientUser.walletBalance);

    if (clientBalance < escrowAmount) {
      // Insufficient wallet balance: Save intent to Redis and return Stripe Checkout URL
      const tranId = `CS-${Date.now()}-${proposalId.replace(/-/g, '').slice(0, 8)}`;

      const paymentIntent = {
        type: 'CONTRACT_ESCROW',
        clientId,
        proposalId,
        jobId: proposal.jobId,
        freelancerId: proposal.freelancerId,
        escrowAmount,
        platformFee,
        createdAt: new Date().toISOString(),
      };
      await this.redis.set(`payment:intent:${tranId}`, JSON.stringify(paymentIntent), 7200);

      const gatewayResponse = await this.stripeService.initPayment({
        tranId,
        totalAmount: escrowAmount,
        cusName: clientUser.email,
        cusEmail: clientUser.email,
        kind: 'CONTRACT',
      });

      return {
        paymentRequired: true,
        message: 'Insufficient wallet balance. Complete payment in USD via Stripe Checkout.',
        gatewayUrl: gatewayResponse.gatewayUrl,
        tranId,
        contract: null,
      };
    }

    // Client has sufficient wallet balance: Execute transactional escrow lock with atomic guards
    const contract = await this.prisma.$transaction(async (tx) => {
      // 1. Atomically deduct escrow amount only if sufficient balance remains
      const balanceUpdate = await tx.user.updateMany({
        where: {
          id: clientId,
          walletBalance: { gte: escrowAmount },
        },
        data: { walletBalance: { decrement: escrowAmount } },
      });
      if (balanceUpdate.count === 0) {
        throw new BadRequestException('Insufficient wallet balance for escrow lock.');
      }

      // 2. Atomically claim job and proposal before forming contract
      const jobClaim = await tx.job.updateMany({
        where: { id: proposal.jobId, status: JobStatus.OPEN },
        data: { status: JobStatus.IN_PROGRESS },
      });
      if (jobClaim.count === 0) {
        throw new ConflictException('Job is no longer open for contract formation.');
      }

      const proposalClaim = await tx.proposal.updateMany({
        where: { id: proposalId, status: ProposalStatus.PENDING },
        data: { status: ProposalStatus.ACCEPTED },
      });
      if (proposalClaim.count === 0) {
        throw new ConflictException('Proposal has already been processed.');
      }

      // 3. Create Contract record
      const createdContract = await tx.contract.create({
        data: {
          proposalId,
          jobId: proposal.jobId,
          clientId,
          freelancerId: proposal.freelancerId,
          escrowAmount,
          platformFee,
          status: ContractStatus.FUNDED,
        },
      });

      // 4. Reject other pending proposals for this job
      await tx.proposal.updateMany({
        where: {
          jobId: proposal.jobId,
          id: { not: proposalId },
          status: ProposalStatus.PENDING,
        },
        data: { status: ProposalStatus.REJECTED },
      });

      // 6. Ensure Conversation exists and initialize workroom with system message
      let conversation = await tx.conversation.findUnique({
        where: {
          jobId_freelancerId: {
            jobId: proposal.jobId,
            freelancerId: proposal.freelancerId,
          },
        },
      });

      const initialText = `Contract formed and escrow funded ($${escrowAmount.toLocaleString()} USD). Project workroom is now active.`;

      if (!conversation) {
        conversation = await tx.conversation.create({
          data: {
            jobId: proposal.jobId,
            proposalId,
            clientId,
            freelancerId: proposal.freelancerId,
            lastMessageText: initialText,
            lastMessageAt: new Date(),
          },
        });
      } else {
        await tx.conversation.update({
          where: { id: conversation.id },
          data: {
            proposalId: conversation.proposalId || proposalId,
            lastMessageText: initialText,
            lastMessageAt: new Date(),
          },
        });
      }

      await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: clientId,
          content: initialText,
          messageType: MessageType.SYSTEM,
        },
      });

      return createdContract;
    });

    return {
      paymentRequired: false,
      message: 'Proposal accepted and escrow funded successfully.',
      contract,
    };
  }

  /**
   * Handles Stripe Checkout completion webhook/redirect:
   * Validates session payload, retrieves intent from Redis, and creates Contract.
   */
  async handlePaymentSuccess(payload: any) {
    const isValid = this.stripeService.validatePayload(payload);
    if (!isValid) {
      return {
        success: false,
        status: 'FAILED',
        message: 'Invalid Stripe payment payload or unverified session status.',
      };
    }

    const tranId = payload.tran_id || payload.client_reference_id || payload.session_id;
    const intentRaw = await this.redis.get(`payment:intent:${tranId}`);

    if (!intentRaw) {
      // Check if contract already exists for this Stripe session (idempotent retry)
      const existingContract = await this.prisma.contract.findUnique({
        where: { stripeSessionId: tranId },
      });
      if (existingContract) {
        return {
          success: true,
          status: 'ALREADY_PROCESSED',
          message: 'Payment has already been processed for this contract.',
          contract: existingContract,
        };
      }
      return {
        success: false,
        status: 'INTENT_EXPIRED_OR_NOT_FOUND',
        message: `No active payment intent found for Stripe session ${tranId}. It may have expired.`,
      };
    }

    const intent = JSON.parse(intentRaw);

    // Form the contract in database atomically
    const contract = await this.prisma.$transaction(async (tx) => {
      const existingByTran = await tx.contract.findUnique({
        where: { stripeSessionId: tranId },
      });
      if (existingByTran) {
        return existingByTran;
      }

      // 1. Update Job & Proposal atomically
      await tx.job.updateMany({
        where: { id: intent.jobId, status: JobStatus.OPEN },
        data: { status: JobStatus.IN_PROGRESS },
      });

      await tx.proposal.updateMany({
        where: { id: intent.proposalId, status: ProposalStatus.PENDING },
        data: { status: ProposalStatus.ACCEPTED },
      });

      // 2. Create Contract
      const created = await tx.contract.create({
        data: {
          proposalId: intent.proposalId,
          jobId: intent.jobId,
          clientId: intent.clientId,
          freelancerId: intent.freelancerId,
          escrowAmount: intent.escrowAmount,
          platformFee: intent.platformFee,
          stripeSessionId: tranId,
          status: ContractStatus.FUNDED,
        },
      });

      // 3. Reject other pending proposals for this job
      await tx.proposal.updateMany({
        where: {
          jobId: intent.jobId,
          id: { not: intent.proposalId },
          status: ProposalStatus.PENDING,
        },
        data: { status: ProposalStatus.REJECTED },
      });

      // 5. Ensure Conversation exists and initialize workroom with system message
      let conversation = await tx.conversation.findUnique({
        where: {
          jobId_freelancerId: {
            jobId: intent.jobId,
            freelancerId: intent.freelancerId,
          },
        },
      });

      const initialText = `Contract formed and escrow funded ($${Number(intent.escrowAmount).toLocaleString()} USD). Project workroom is now active.`;

      if (!conversation) {
        conversation = await tx.conversation.create({
          data: {
            jobId: intent.jobId,
            proposalId: intent.proposalId,
            clientId: intent.clientId,
            freelancerId: intent.freelancerId,
            lastMessageText: initialText,
            lastMessageAt: new Date(),
          },
        });
      } else {
        await tx.conversation.update({
          where: { id: conversation.id },
          data: {
            proposalId: conversation.proposalId || intent.proposalId,
            lastMessageText: initialText,
            lastMessageAt: new Date(),
          },
        });
      }

      await tx.message.create({
        data: {
          conversationId: conversation.id,
          senderId: intent.clientId,
          content: initialText,
          messageType: MessageType.SYSTEM,
        },
      });

      return created;
    });

    // Remove intent from Redis once executed
    await this.redis.del(`payment:intent:${tranId}`);

    return {
      success: true,
      status: 'SUCCESS',
      message: 'Contract successfully formed and escrow funded via Stripe.',
      contract,
    };
  }
}
