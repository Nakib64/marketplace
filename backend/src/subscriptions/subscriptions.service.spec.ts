import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { BillingCycle, SubscriptionTierSlug } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { computePoFinancials } from '../orders/utils/commission-tier.util.js';
import { SubscriptionsService } from './subscriptions.service.js';
import { enforceOrgMonthlyBidQuota, enforceOrgSkuQuota } from './utils/subscription-quota.util.js';

describe('SubscriptionsModule, Quotas & Fee Discounts', () => {
  it('enforces active SKU quota for STARTER / FREE tier', async () => {
    const prisma = {
      organizationSubscription: { findUnique: vi.fn().mockResolvedValue(null) },
      catalogProduct: { count: vi.fn().mockResolvedValue(10) },
    };
    await expect(enforceOrgSkuQuota(prisma, 'org-1')).rejects.toThrow(ForbiddenException);
  });

  it('enforces monthly RFQ bid quota and allows unlimited (-1) plans', async () => {
    const freePrisma = {
      organizationSubscription: { findUnique: vi.fn().mockResolvedValue(null) },
      quote: { count: vi.fn().mockResolvedValue(15) },
    };
    await expect(enforceOrgMonthlyBidQuota(freePrisma, 'org-1')).rejects.toThrow(ForbiddenException);

    const entPrisma = {
      organizationSubscription: {
        findUnique: vi.fn().mockResolvedValue({ status: 'ACTIVE', plan: { rfqMonthlyBidQuota: -1 } }),
      },
      quote: { count: vi.fn().mockResolvedValue(500) },
    };
    await expect(enforceOrgMonthlyBidQuota(entPrisma, 'org-1')).resolves.toBeUndefined();
  });

  it('applies commissionDiscountBps transparently on Purchase Order financials', () => {
    const base = computePoFinancials(50_000, 0, 0);
    const pro = computePoFinancials(50_000, 0, 0, undefined, 50); // 5.0% -> 4.5%
    expect(base.rate).toBe(5);
    expect(pro.rate).toBe(4.5);
    expect(pro.platformFee).toBe(2250);
  });

  it('upgrades plan atomically via WALLET and fails gracefully on insufficient funds', async () => {
    const prisma: any = {
      subscriptionPlan: {
        count: vi.fn().mockResolvedValue(3),
        findUnique: vi.fn().mockResolvedValue({ id: 'plan-pro', slug: SubscriptionTierSlug.VERIFIED_PRO, monthlyPrice: 4500, annualPrice: 45000, isActive: true }),
      },
      $transaction: vi.fn((cb: any) =>
        cb({
          organization: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
          organizationSubscription: { upsert: vi.fn() },
        }),
      ),
    };
    const svc = new SubscriptionsService(prisma, { logAction: vi.fn() } as any);
    await expect(svc.upgradeOrganization('org-1', SubscriptionTierSlug.VERIFIED_PRO, BillingCycle.MONTHLY, 'WALLET')).rejects.toThrow(
      BadRequestException,
    );
  });
});
