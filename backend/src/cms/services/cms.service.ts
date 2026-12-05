import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UpdateHomepageCmsDto } from '../dto/update-homepage-cms.dto.js';

const DEFAULT_METRICS = [
  { value: '$14.2M+', label: 'Escrow-Protected POs', sub: 'Cleared USD B2B orders', color: 'text-primary' },
  { value: '99.4%', label: 'On-Time GRN Rate', sub: 'Verified factory inspections', color: 'text-secondary' },
  { value: '1,200+', label: 'KYB-Verified Orgs', sub: 'Factories & wholesalers', color: 'text-on-surface' },
  { value: '< 24 hrs', label: 'Stripe & ACH Settlement', sub: 'Verified USD payouts', color: 'text-primary-container' },
];

const DEFAULT_TESTIMONIALS = [
  {
    author: 'Tariqul Islam',
    role: 'Head of Procurement, Bengal Apparel Group',
    badge: 'Verified Corporate Buyer',
    quote:
      'Sourced 25,000 meters of OEKO-TEX woven fabric via Meridian RFQ within 48 hours. Milestone USD escrow gave finance complete security until factory GRN inspection.',
    stat: '$142,000',
    statLabel: 'Procured via Escrow',
    avatar: '/images/studio/warehouse-inspection.jpg',
  },
  {
    author: 'Farhana Rahman',
    role: 'Managing Director, Delta Corrugated Packaging',
    badge: 'KYB-Verified Supplier',
    quote:
      'Selling nationwide without bad-debt cheque bounces transformed our cash cycle. Approved dispatch milestones credit our corporate bank account via ACH & Stripe Connect.',
    stat: '$98,500',
    statLabel: 'Settled Orders',
    avatar: '/images/studio/corrugated-mill.jpg',
  },
  {
    author: 'Mahmud Hasan',
    role: 'Supply Chain Director, Northern Pharma Care',
    badge: 'Enterprise Buyer',
    quote:
      'Our procurement team issues multi-lot USD POs across apparel, packaging, and industrial hardware vendors from one audited workspace with commercial invoices and tracking.',
    stat: '$215,000',
    statLabel: 'Annual PO Volume',
    avatar: '/images/studio/textile-mill.jpg',
  },
];

const DEFAULT_BRANDS = ['Meridian Corrugated', 'Delta Textile Mills', 'Apex Precision CNC', 'Korsakov Safety Corp', 'Nordic Office Systems'];

@Injectable()
export class CmsService {
  constructor(private readonly prisma: PrismaService) {}

  async getHomepageCms() {
    let cms = await this.prisma.homepageCms.findUnique({
      where: { id: 'default' },
    });

    if (!cms) {
      cms = await this.prisma.homepageCms.create({
        data: {
          id: 'default',
          heroBadge: 'Meridian B2B • Verified KYB & USD Milestone Escrow',
          heroTitle: 'Wholesale trade backed by escrow',
          heroSubtitle:
            'Source bulk apparel textiles, industrial packaging, precision hardware, and PPE from KYB-verified global manufacturers with GRN-protected USD settlement.',
          heroPrimaryCtaText: 'Browse Catalog',
          heroPrimaryCtaLink: '/catalog',
          heroSecondaryCtaText: 'Post Buying RFQ',
          heroSecondaryCtaLink: '/dashboard/rfqs',
          showcaseBadge: 'FOR BUYERS & MANUFACTURERS',
          showcaseTitle: 'Procure at factory scale with zero counterparty risk',
          showcaseDescription:
            'Compare tiered MOQ USD quotes, lock milestone PO escrow via Stripe Checkout or Corporate ACH / Wire, and release funds automatically upon Goods Received Note acceptance.',
          metrics: DEFAULT_METRICS,
          testimonials: DEFAULT_TESTIMONIALS,
          trustedBrands: DEFAULT_BRANDS,
          clientCtaTitle: 'Source verified bulk supply',
          clientCtaText:
            'Issue structured RFQs, evaluate itemized USD quotes, and track dispatch challans and commercial invoices in one B2B workspace.',
          talentCtaTitle: 'Sell to corporate buyers',
          talentCtaText:
            'Verify your corporate entity once, list wholesale SKUs in USD, win institutional RFQs, and receive guaranteed Stripe Connect or ACH settlement.',
        },
      });
    }

    const [
      totalActiveSkus,
      verifiedSuppliersCount,
      openRfqsCount,
      completedOrdersCount,
      escrowAgg,
    ] = await Promise.all([
      this.prisma.catalogProduct.count({ where: { isActive: true } }),
      this.prisma.organization.count({
        where: { type: { in: ['SUPPLIER', 'BOTH'] }, kybStatus: 'VERIFIED' },
      }),
      this.prisma.rfq.count({ where: { status: 'OPEN' } }),
      this.prisma.purchaseOrder.count(),
      this.prisma.purchaseOrder.aggregate({ _sum: { escrowAmount: true } }),
    ]);

    return {
      ...cms,
      liveStats: {
        totalActiveSkus,
        verifiedSuppliersCount,
        openRfqsCount,
        completedOrdersCount,
        totalEscrowVolumeUsd: Number(escrowAgg?._sum?.escrowAmount || 0),
      },
    };
  }

  async updateHomepageCms(dto: UpdateHomepageCmsDto) {
    const dataToSave: any = { ...dto };
    if (dto.metrics) dataToSave.metrics = dto.metrics;
    if (dto.testimonials) dataToSave.testimonials = dto.testimonials;
    if (dto.trustedBrands) dataToSave.trustedBrands = dto.trustedBrands;

    return this.prisma.homepageCms.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        ...dataToSave,
      },
      update: dataToSave,
    });
  }
}
