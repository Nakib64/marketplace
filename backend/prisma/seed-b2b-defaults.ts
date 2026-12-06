import { BillingCycle, KybStatus, PrismaClient, SubscriptionStatus, SubscriptionTierSlug } from '@prisma/client';

export async function seedB2bDefaults(prisma: PrismaClient) {
  await prisma.platformSetting.upsert({
    where: { id: 'default' },
    update: {
      commissionTiers: [
        { maxAmount: 10_000, ratePercent: 5.0 },
        { maxAmount: 100_000, ratePercent: 3.5 },
        { maxAmount: null, ratePercent: 2.0 },
      ],
      stripeMaxLimit: 25000,
      highValuePayoutThreshold: 2500,
      escrowBankName: 'Column Bank N.A.',
      escrowBankBranch: 'New York Corporate Treasury, NY',
      escrowBankAccountName: 'Meridian Global Procurement Escrow LLC',
      escrowBankAccountNumber: '984012849102',
      escrowBankRoutingNumber: '021000021',
    },
    create: {
      id: 'default',
      platformFeePercentage: 5.0,
      commissionTiers: [
        { maxAmount: 10_000, ratePercent: 5.0 },
        { maxAmount: 100_000, ratePercent: 3.5 },
        { maxAmount: null, ratePercent: 2.0 },
      ],
      stripeMaxLimit: 25000,
    },
  });

  await prisma.homepageCms.upsert({
    where: { id: 'default' },
    update: {
      heroBadge: 'Meridian B2B • Verified KYB & USD Milestone Escrow',
      heroTitle: 'Wholesale trade backed by escrow',
      heroSubtitle:
        'Source bulk apparel inputs, industrial packaging, precision hardware, and workplace gear from KYB-verified global manufacturers with GRN-protected USD settlement.',
      heroPrimaryCtaText: 'Browse Catalog',
      heroPrimaryCtaLink: '/dashboard/catalog',
      heroSecondaryCtaText: 'Post Buying RFQ',
      heroSecondaryCtaLink: '/dashboard/rfqs/new',
      showcaseBadge: 'FOR BUYERS & MANUFACTURERS',
      showcaseTitle: 'Procure at factory scale with zero counterparty risk',
      trustedBrands: ['Meridian Corrugated', 'Delta Fine Twill', 'Apex Precision Alloy', 'SafeGuard PPE', 'Nordic Office Systems'],
      metrics: [
        { value: '$14.2M+', label: 'Verified B2B GMV', sub: 'Ring-fenced via Stripe & Column Escrow Trust accounts' },
        { value: '42 Mills', label: 'KYB Audited Suppliers', sub: 'Corporate registration, EIN & ISO compliance verified' },
        { value: '98.7%', label: 'On-Time GRN Pass', sub: 'AQL 2.5 batch inspection before final USD payout' },
        { value: '< 48h', label: 'Avg. RFQ Quote Turnaround', sub: 'Blind multi-vendor comparison across landed USD costs' },
      ],
      testimonials: [
        {
          author: 'Rafiqul Islam',
          role: 'Head of Supply Chain, Savoy Knitwear Ltd.',
          badge: 'Verified Enterprise Buyer',
          quote: 'Moving our export carton and woven trim tenders onto Meridian cut RFQ turnaround from nine days to under 36 hours with automated Commercial Invoice reconciliation.',
          stat: '$240,000',
          statLabel: 'Procured in Q1',
          avatar: '/images/studio/corrugator-mill.jpg',
        },
        {
          author: 'Nusrat Jahan',
          role: 'Director of Operations, Meridian Corrugated Mills',
          badge: 'Verified Pro Supplier',
          quote: 'Escrow-locked Purchase Orders eliminate buyer payment anxiety. Once Buyer GRN passes, ACH & Stripe Connect settlement hits our corporate account within 24 hours.',
          stat: '99.1%',
          statLabel: 'On-Time Release',
          avatar: '/images/studio/warehouse-inspection.jpg',
        },
      ],
      clientCtaTitle: 'Procure industrial inputs with zero counterparty risk',
      clientCtaText: 'Launch sealed-bid BOQ tenders, lock staged USD escrow Purchase Orders via Stripe Checkout or Corporate ACH / Wire, and release funds strictly upon Goods Receipt Note inspection.',
      talentCtaTitle: 'Scale factory utilization & direct B2B contracts',
      talentCtaText: 'Publish tiered MOQ USD catalogs, bid on vetted institutional buyers globally, and receive automated Stripe & ACH settlement upon verified GRN sign-off.',
    },
    create: {
      id: 'default',
      heroBadge: 'Meridian B2B • Verified KYB & USD Milestone Escrow',
      heroTitle: 'Wholesale trade backed by escrow',
      heroSubtitle:
        'Source bulk apparel inputs, industrial packaging, precision hardware, and workplace gear from KYB-verified global manufacturers with GRN-protected USD settlement.',
      heroPrimaryCtaText: 'Browse Catalog',
      heroPrimaryCtaLink: '/dashboard/catalog',
      heroSecondaryCtaText: 'Post Buying RFQ',
      heroSecondaryCtaLink: '/dashboard/rfqs/new',
      showcaseBadge: 'FOR BUYERS & MANUFACTURERS',
      showcaseTitle: 'Procure at factory scale with zero counterparty risk',
      trustedBrands: ['Meridian Corrugated', 'Delta Fine Twill', 'Apex Precision Alloy', 'SafeGuard PPE', 'Nordic Office Systems'],
      metrics: [
        { value: '$14.2M+', label: 'Verified B2B GMV', sub: 'Ring-fenced via Stripe & Column Escrow Trust accounts' },
        { value: '42 Mills', label: 'KYB Audited Suppliers', sub: 'Corporate registration, EIN & ISO compliance verified' },
        { value: '98.7%', label: 'On-Time GRN Pass', sub: 'AQL 2.5 batch inspection before final USD payout' },
        { value: '< 48h', label: 'Avg. RFQ Quote Turnaround', sub: 'Blind multi-vendor comparison across landed USD costs' },
      ],
      testimonials: [
        {
          author: 'Rafiqul Islam',
          role: 'Head of Supply Chain, Savoy Knitwear Ltd.',
          badge: 'Verified Enterprise Buyer',
          quote: 'Moving our export carton and woven trim tenders onto Meridian cut RFQ turnaround from nine days to under 36 hours with automated Commercial Invoice reconciliation.',
          stat: '$240,000',
          statLabel: 'Procured in Q1',
          avatar: '/images/studio/corrugator-mill.jpg',
        },
        {
          author: 'Nusrat Jahan',
          role: 'Director of Operations, Meridian Corrugated Mills',
          badge: 'Verified Pro Supplier',
          quote: 'Escrow-locked Purchase Orders eliminate buyer payment anxiety. Once Buyer GRN passes, ACH & Stripe Connect settlement hits our corporate account within 24 hours.',
          stat: '99.1%',
          statLabel: 'On-Time Release',
          avatar: '/images/studio/warehouse-inspection.jpg',
        },
      ],
      clientCtaTitle: 'Procure industrial inputs with zero counterparty risk',
      clientCtaText: 'Launch sealed-bid BOQ tenders, lock staged USD escrow Purchase Orders via Stripe Checkout or Corporate ACH / Wire, and release funds strictly upon Goods Receipt Note inspection.',
      talentCtaTitle: 'Scale factory utilization & direct B2B contracts',
      talentCtaText: 'Publish tiered MOQ USD catalogs, bid on vetted institutional buyers globally, and receive automated Stripe & ACH settlement upon verified GRN sign-off.',
    },
  });

  const plans = [
    { slug: SubscriptionTierSlug.FREE, name: 'Starter Supplier', monthlyPrice: 0, annualPrice: 0, maxPublishedSkus: 10, featuredSlotQuota: 0, commissionDiscountBps: 0, rfqMonthlyBidQuota: 15 },
    { slug: SubscriptionTierSlug.VERIFIED_PRO, name: 'Verified Pro Supplier', monthlyPrice: 49, annualPrice: 490, maxPublishedSkus: 100, featuredSlotQuota: 5, commissionDiscountBps: 50, rfqMonthlyBidQuota: 150 },
    { slug: SubscriptionTierSlug.ENTERPRISE, name: 'Enterprise Factory', monthlyPrice: 149, annualPrice: 1490, maxPublishedSkus: -1, featuredSlotQuota: 25, commissionDiscountBps: 100, rfqMonthlyBidQuota: -1 },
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
