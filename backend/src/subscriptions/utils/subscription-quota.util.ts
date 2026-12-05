import { ForbiddenException } from '@nestjs/common';
import { SubscriptionStatus } from '@prisma/client';

const DEFAULT_FREE_SKUS = 10;
const DEFAULT_FREE_BIDS = 15;

export async function getActiveOrgPlan(prismaLike: any, organizationId: string) {
  const sub = await prismaLike.organizationSubscription?.findUnique?.({
    where: { organizationId },
    include: { plan: true },
  });
  if (!sub || sub.status !== SubscriptionStatus.ACTIVE) return null;
  if (sub.currentPeriodEnd && new Date(sub.currentPeriodEnd) < new Date()) return null;
  return sub.plan ?? null;
}

export async function enforceOrgSkuQuota(prismaLike: any, organizationId: string): Promise<void> {
  if (!prismaLike?.catalogProduct?.count) return;
  const plan = await getActiveOrgPlan(prismaLike, organizationId);
  const limit = plan ? plan.maxPublishedSkus : DEFAULT_FREE_SKUS;
  if (limit < 0) return;

  const activeCount = await prismaLike.catalogProduct.count({
    where: { organizationId, isActive: true },
  });
  if (activeCount >= limit) {
    throw new ForbiddenException(
      `Active SKU limit (${limit}) reached for your current plan. Upgrade to VERIFIED_PRO or ENTERPRISE to publish more products.`,
    );
  }
}

export async function enforceOrgMonthlyBidQuota(prismaLike: any, supplierOrgId: string): Promise<void> {
  if (!prismaLike?.quote?.count) return;
  const plan = await getActiveOrgPlan(prismaLike, supplierOrgId);
  const limit = plan ? plan.rfqMonthlyBidQuota : DEFAULT_FREE_BIDS;
  if (limit < 0) return;

  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const usedBids = await prismaLike.quote.count({
    where: { supplierOrgId, createdAt: { gte: monthStart } },
  });
  if (usedBids >= limit) {
    throw new ForbiddenException(
      `Monthly RFQ quote limit (${limit}) reached for your current plan. Upgrade your organization subscription.`,
    );
  }
}

export async function resolveSupplierDiscountBps(prismaLike: any, supplierOrgId: string): Promise<number> {
  const plan = await getActiveOrgPlan(prismaLike, supplierOrgId);
  return plan?.commissionDiscountBps ?? 0;
}
