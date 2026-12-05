import { BillingCycle, KybStatus, PrismaClient, SubscriptionStatus, SubscriptionTierSlug } from '@prisma/client';

export async function seedB2bDefaults(prisma: PrismaClient) {
  await prisma.platformSetting.upsert({
    where: { id: 'default' },
    update: {
      commissionTiers: [
        { maxAmount: 100_000, ratePercent: 5.0 },
        { maxAmount: 1_000_000, ratePercent: 3.5 },
        { maxAmount: null, ratePercent: 2.0 },
      ],
      sslcommerzMaxLimit: 500000,
    },
    create: {
      id: 'default',
      platformFeePercentage: 5.0,
      commissionTiers: [
        { maxAmount: 100_000, ratePercent: 5.0 },
        { maxAmount: 1_000_000, ratePercent: 3.5 },
        { maxAmount: null, ratePercent: 2.0 },
      ],
      sslcommerzMaxLimit: 500000,
    },
  });

  await prisma.homepageCms.upsert({
    where: { id: 'default' },
    update: {
      heroBadge: 'Meridian B2B • Verified KYB & Milestone Escrow',
      heroTitle: 'Wholesale trade backed by escrow',
      heroSubtitle:
        'Source bulk RMG inputs, industrial packaging, electronics, and MRO equipment from KYB-verified Bangladesh manufacturers with GRN-protected settlement.',
      heroPrimaryCtaText: 'Browse Catalog',
      heroPrimaryCtaLink: '/products',
      heroSecondaryCtaText: 'Post Buying RFQ',
      heroSecondaryCtaLink: '/buyer/rfqs/new',
      showcaseBadge: 'FOR BUYERS & MANUFACTURERS',
      showcaseTitle: 'Procure at factory scale with zero counterparty risk',
      trustedBrands: ['PRAN-RFL Suppliers', 'Square Packaging', 'Apex Footwear Vendors', 'Walton OEM', 'ACS Textiles'],
    },
    create: {
      id: 'default',
      heroBadge: 'Meridian B2B • Verified KYB & Milestone Escrow',
      heroTitle: 'Wholesale trade backed by escrow',
      heroSubtitle:
        'Source bulk RMG inputs, industrial packaging, electronics, and MRO equipment from KYB-verified Bangladesh manufacturers with GRN-protected settlement.',
      heroPrimaryCtaText: 'Browse Catalog',
      heroPrimaryCtaLink: '/products',
      heroSecondaryCtaText: 'Post Buying RFQ',
      heroSecondaryCtaLink: '/buyer/rfqs/new',
      showcaseBadge: 'FOR BUYERS & MANUFACTURERS',
      showcaseTitle: 'Procure at factory scale with zero counterparty risk',
      trustedBrands: ['PRAN-RFL Suppliers', 'Square Packaging', 'Apex Footwear Vendors', 'Walton OEM', 'ACS Textiles'],
    },
  });

  const plans = [
    { slug: SubscriptionTierSlug.FREE, name: 'Starter Supplier', monthlyPrice: 0, annualPrice: 0, maxPublishedSkus: 10, featuredSlotQuota: 0, commissionDiscountBps: 0, rfqMonthlyBidQuota: 15 },
    { slug: SubscriptionTierSlug.VERIFIED_PRO, name: 'Verified Pro Supplier', monthlyPrice: 4500, annualPrice: 45000, maxPublishedSkus: 100, featuredSlotQuota: 5, commissionDiscountBps: 50, rfqMonthlyBidQuota: 150 },
    { slug: SubscriptionTierSlug.ENTERPRISE, name: 'Enterprise Factory', monthlyPrice: 15000, annualPrice: 150000, maxPublishedSkus: -1, featuredSlotQuota: 25, commissionDiscountBps: 100, rfqMonthlyBidQuota: -1 },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }

  const verifiedOrg = await prisma.organization.findFirst({ where: { kybStatus: KybStatus.VERIFIED } });
  const proPlan = await prisma.subscriptionPlan.findUnique({ where: { slug: SubscriptionTierSlug.VERIFIED_PRO } });
  if (verifiedOrg && proPlan) {
    await prisma.organizationSubscription.upsert({
      where: { organizationId: verifiedOrg.id },
      update: {},
      create: {
        organizationId: verifiedOrg.id,
        planId: proPlan.id,
        billingCycle: BillingCycle.ANNUAL,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        paymentMethod: 'SYSTEM_SEED',
        invoiceNumber: 'SUB-SEED-2026',
      },
    });
  }
}
