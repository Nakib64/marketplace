import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BillingCycle, SubscriptionStatus, SubscriptionTierSlug } from '@prisma/client';
import * as crypto from 'node:crypto';
import { AuditLoggerService } from '../admin/audit/services/audit-logger.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

const DEFAULT_PLANS = [
  { slug: SubscriptionTierSlug.FREE, name: 'Starter Supplier', monthlyPrice: 0, annualPrice: 0, maxPublishedSkus: 10, featuredSlotQuota: 0, commissionDiscountBps: 0, rfqMonthlyBidQuota: 15 },
  { slug: SubscriptionTierSlug.VERIFIED_PRO, name: 'Verified Pro Supplier', monthlyPrice: 4500, annualPrice: 45000, maxPublishedSkus: 100, featuredSlotQuota: 5, commissionDiscountBps: 50, rfqMonthlyBidQuota: 150 },
  { slug: SubscriptionTierSlug.ENTERPRISE, name: 'Enterprise Factory', monthlyPrice: 15000, annualPrice: 150000, maxPublishedSkus: -1, featuredSlotQuota: 25, commissionDiscountBps: 100, rfqMonthlyBidQuota: -1 },
];

@Injectable()
export class SubscriptionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  async ensureDefaultPlans() {
    const count = await this.prisma.subscriptionPlan.count();
    if (count > 0) return;
    for (const plan of DEFAULT_PLANS) {
      await this.prisma.subscriptionPlan.upsert({ where: { slug: plan.slug }, update: {}, create: plan });
    }
  }

  async listActivePlans() {
    await this.ensureDefaultPlans();
    return this.prisma.subscriptionPlan.findMany({ where: { isActive: true }, orderBy: { monthlyPrice: 'asc' } });
  }

  async getOrgOverview(organizationId: string) {
    await this.ensureDefaultPlans();
    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);

    const [sub, freePlan, publishedSkus, monthlyBids] = await Promise.all([
      this.prisma.organizationSubscription.findUnique({ where: { organizationId }, include: { plan: true } }),
      this.prisma.subscriptionPlan.findUnique({ where: { slug: SubscriptionTierSlug.FREE } }),
      this.prisma.catalogProduct.count({ where: { organizationId, isActive: true } }),
      this.prisma.quote.count({ where: { supplierOrgId: organizationId, createdAt: { gte: monthStart } } }),
    ]);

    return {
      activePlan: sub?.plan ?? freePlan,
      subscription: sub,
      usage: { publishedSkus, monthlyBids },
    };
  }

  async upgradeOrganization(
    organizationId: string,
    planSlug: SubscriptionTierSlug,
    billingCycle: BillingCycle = BillingCycle.MONTHLY,
    paymentMethod: 'WALLET' | 'ADMIN_GRANT' = 'WALLET',
  ) {
    await this.ensureDefaultPlans();
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { slug: planSlug } });
    if (!plan || !plan.isActive) throw new NotFoundException('Subscription plan not available.');

    const price = Number(billingCycle === BillingCycle.ANNUAL ? plan.annualPrice : plan.monthlyPrice);
    const periodDays = billingCycle === BillingCycle.ANNUAL ? 365 : 30;
    const nextEnd = new Date(Date.now() + periodDays * 24 * 60 * 60 * 1000);
    const invoiceNumber = `SUB-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;

    return this.prisma.$transaction(async (tx) => {
      if (price > 0 && paymentMethod === 'WALLET') {
        const deducted = await tx.organization.updateMany({
          where: { id: organizationId, walletBalance: { gte: price } },
          data: { walletBalance: { decrement: price } },
        });
        if (deducted.count === 0) {
          throw new BadRequestException(`Insufficient organization wallet balance (BDT ${price.toLocaleString()} required).`);
        }
      }

      return tx.organizationSubscription.upsert({
        where: { organizationId },
        update: { planId: plan.id, billingCycle, status: SubscriptionStatus.ACTIVE, currentPeriodStart: new Date(), currentPeriodEnd: nextEnd, paymentMethod: price === 0 ? 'SYSTEM_FREE' : paymentMethod, invoiceNumber },
        create: { organizationId, planId: plan.id, billingCycle, status: SubscriptionStatus.ACTIVE, currentPeriodStart: new Date(), currentPeriodEnd: nextEnd, paymentMethod: price === 0 ? 'SYSTEM_FREE' : paymentMethod, invoiceNumber },
        include: { plan: true },
      });
    });
  }

  async listAdminPlans() {
    await this.ensureDefaultPlans();
    return this.prisma.subscriptionPlan.findMany({ orderBy: { monthlyPrice: 'asc' } });
  }

  async updateAdminPlan(
    adminId: string,
    slug: SubscriptionTierSlug,
    patch: { name?: string; monthlyPrice?: number; annualPrice?: number; maxPublishedSkus?: number; featuredSlotQuota?: number; commissionDiscountBps?: number; rfqMonthlyBidQuota?: number; isActive?: boolean },
  ) {
    const updated = await this.prisma.subscriptionPlan.update({ where: { slug }, data: patch });
    await this.auditLogger.logAction({ adminId, action: 'SUBSCRIPTION_PLAN_UPDATED', targetType: 'SUBSCRIPTION_PLAN', targetId: updated.id, details: `Updated ${slug}` });
    return updated;
  }

  listOrganizationSubscriptions() {
    return this.prisma.organizationSubscription.findMany({
      include: { organization: { select: { id: true, legalName: true, tradeName: true, kybStatus: true } }, plan: true },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
  }
}
