import 'dotenv/config';
import { Incoterms, PrismaClient, RfqStatus, RfqVisibility } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/marketplace_db?schema=public';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const buyerOrg =
    (await prisma.organization.findFirst({ where: { slug: 'savoy-knitwear-apparel' } })) ||
    (await prisma.organization.findFirst({ where: { type: { in: ['BUYER', 'BOTH'] } } }));
  const member = buyerOrg
    ? await prisma.organizationMember.findFirst({ where: { organizationId: buyerOrg.id } })
    : null;
  if (!buyerOrg || !member) {
    console.log('[RfqSeed] No buyer organization found. Run prisma:seed and prisma:backfill-orgs first.');
    return;
  }

  const pkgCat = await prisma.category.findUnique({ where: { slug: 'packaging' } });
  const txtCat = await prisma.category.findUnique({ where: { slug: 'textiles' } });
  const kraft = await prisma.catalogProduct.findUnique({ where: { slug: '5-ply-export-kraft-carton' } });
  const bolts = await prisma.catalogProduct.findUnique({ where: { slug: 'ss316-flange-bolt-assembly' } });

  const tenders = [
    {
      rfqNumber: 'RFQ-2026-4001',
      slug: 'q1-export-packaging-fastener-boq',
      title: 'Q1 Export Corrugated & Fastener Replenishment',
      categoryId: pkgCat?.id || null,
      deliveryCity: 'Newark, NJ',
      deliveryAddress: 'Port Newark Logistics Corridor, Bldg 18, Newark, NJ',
      incoterms: Incoterms.EXW,
      bidDeadline: new Date(Date.now() + 10 * 86400_000),
      deliveryDeadline: new Date(Date.now() + 25 * 86400_000),
      isSealedBid: true,
      lineItems: [
        {
          productId: kraft?.id || null,
          itemName: '5-Ply Export Corrugated Carton (350 GSM)',
          skuOrPartNo: 'PKG-KRF-500',
          specifications: '450x350x300 mm, BC Flute, moisture-sealed export liner',
          quantity: 2500,
          unitOfMeasure: 'pc',
          targetUnitPrice: 0.64,
          sortOrder: 0,
        },
        {
          productId: bolts?.id || null,
          itemName: 'SS316 Precision Flange Bolt Set',
          skuOrPartNo: 'HRD-316-2K',
          specifications: 'DIN 933 M10x45mm A4-80 stainless steel with batch certificate',
          quantity: 4000,
          unitOfMeasure: 'set',
          targetUnitPrice: 0.24,
          sortOrder: 1,
        },
      ],
    },
    {
      rfqNumber: 'RFQ-2026-4002',
      slug: 'combed-organic-twill-spring-lot',
      title: 'Combed Organic Cotton Twill Lot — Spring Production',
      categoryId: txtCat?.id || null,
      deliveryCity: 'Long Beach, CA',
      deliveryAddress: 'Pacific Trade Distribution Center, Gate 3, Long Beach, CA',
      incoterms: Incoterms.FOB,
      bidDeadline: new Date(Date.now() + 14 * 86400_000),
      deliveryDeadline: new Date(Date.now() + 35 * 86400_000),
      isSealedBid: false,
      lineItems: [
        {
          productId: null,
          itemName: 'Sanforized Combed Cotton Twill 280 GSM',
          skuOrPartNo: 'TXT-TWL-300',
          specifications: '58 inch width, reactive vat dyed Olive & Ecru shades',
          quantity: 1800,
          unitOfMeasure: 'yd',
          targetUnitPrice: 3.95,
          sortOrder: 0,
        },
      ],
    },
  ];

  for (const t of tenders) {
    const existing = await prisma.rfq.findUnique({ where: { slug: t.slug } });
    if (existing) {
      await prisma.rfq.delete({ where: { id: existing.id } });
    }
    await prisma.rfq.create({
      data: {
        rfqNumber: t.rfqNumber,
        slug: t.slug,
        buyerOrgId: buyerOrg.id,
        createdByUserId: member.userId,
        title: t.title,
        categoryId: t.categoryId,
        visibility: RfqVisibility.BROADCAST,
        deliveryCity: t.deliveryCity,
        deliveryAddress: t.deliveryAddress,
        incoterms: t.incoterms,
        bidDeadline: t.bidDeadline,
        deliveryDeadline: t.deliveryDeadline,
        isSealedBid: t.isSealedBid,
        preferredPaymentTerms: '30% Escrow Advance / 70% Upon GRN',
        status: RfqStatus.OPEN,
        lineItems: { create: t.lineItems },
      },
    });
  }

  console.log('[RfqSeed] Seeded 2 multi-line BOQ RFQs cleanly.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
