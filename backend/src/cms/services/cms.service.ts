import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { UpdateHomepageCmsDto } from '../dto/update-homepage-cms.dto.js';

const DEFAULT_METRICS = [
  { value: '৳250M+', label: 'Escrow-Protected POs', sub: 'Cleared B2B orders', color: 'text-primary' },
  { value: '99.4%', label: 'On-Time GRN Rate', sub: 'Verified deliveries', color: 'text-secondary' },
  { value: '1,200+', label: 'KYB-Verified Orgs', sub: 'Factories & wholesalers', color: 'text-on-surface' },
  { value: '< 24 hrs', label: 'Bank EFT & RTGS', sub: 'Verified supplier payouts', color: 'text-primary-container' },
];

const DEFAULT_TESTIMONIALS = [
  {
    author: 'Tariqul Islam',
    role: 'Head of Procurement, Bengal Apparel Group',
    badge: 'Verified Corporate Buyer',
    quote:
      'Sourced 25,000 meters of OEKO-TEX woven fabric via Banglance RFQ within 48 hours. Milestone escrow gave finance complete security until factory GRN inspection.',
    stat: '৳14.2M',
    statLabel: 'Procured via Escrow',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
  },
  {
    author: 'Farhana Rahman',
    role: 'Managing Director, Delta Corrugated Packaging',
    badge: 'KYB-Verified Supplier',
    quote:
      'Selling nationwide without bad-debt cheque bounces transformed our cash cycle. Approved dispatch milestones credit our corporate bank account via BEFTN.',
    stat: '৳9.8M',
    statLabel: 'Settled Orders',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&h=120&q=80',
  },
  {
    author: 'Mahmud Hasan',
    role: 'Supply Chain Director, Northern Pharma Care',
    badge: 'Enterprise Buyer',
    quote:
      'Our procurement team issues multi-lot POs across RMG, packaging, and MRO vendors from one audited workspace with VAT invoices and challan tracking.',
    stat: '৳21.5M',
    statLabel: 'Annual PO Volume',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
  },
];

const DEFAULT_BRANDS = ['PRAN-RFL Suppliers', 'Square Packaging', 'Apex Footwear Vendors', 'Walton OEM', 'ACS Textiles'];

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
          heroBadge: 'Banglance B2B • Verified KYB & Milestone Escrow',
          heroTitle: 'Wholesale trade backed by escrow',
          heroSubtitle:
            'Source bulk RMG inputs, industrial packaging, electronics, and MRO equipment from KYB-verified Bangladesh manufacturers with GRN-protected settlement.',
          heroPrimaryCtaText: 'Browse Catalog',
          heroPrimaryCtaLink: '/catalog',
          heroSecondaryCtaText: 'Post Buying RFQ',
          heroSecondaryCtaLink: '/dashboard/rfqs',
          showcaseBadge: 'FOR BUYERS & MANUFACTURERS',
          showcaseTitle: 'Procure at factory scale with zero counterparty risk',
          showcaseDescription:
            'Compare tiered MOQ quotes, lock milestone PO escrow via BEFTN/RTGS or SSLCommerz, and release funds automatically upon Goods Received Note acceptance.',
          metrics: DEFAULT_METRICS,
          testimonials: DEFAULT_TESTIMONIALS,
          trustedBrands: DEFAULT_BRANDS,
          clientCtaTitle: 'Source verified bulk supply',
          clientCtaText:
            'Issue structured RFQs, evaluate itemized supplier quotes, and track dispatch challans and VAT invoices in one B2B workspace.',
          talentCtaTitle: 'Sell to corporate buyers',
          talentCtaText:
            'Verify your Trade License and BIN/VAT once, list wholesale SKUs, win institutional RFQs, and receive guaranteed BEFTN settlement.',
        },
      });
    }

    return cms;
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
