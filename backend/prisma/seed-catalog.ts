import 'dotenv/config';
import { Incoterms, KybStatus, OrgType, PrismaClient, ProductAngleTag } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { seedB2bDefaults } from './seed-b2b-defaults.js';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/marketplace_db?schema=public';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const categories = [
    { name: 'Packaging & Corrugated', slug: 'packaging', description: 'Export kraft cartons & mailers' },
    { name: 'Textiles & RMG Trim', slug: 'textiles', description: 'Combed cottons & garment hardware' },
    { name: 'Industrial Hardware', slug: 'hardware', description: 'SS316 fasteners & CNC components' },
    { name: 'Corporate IT & Workspace', slug: 'corporate-it', description: 'Studio workstations & IT systems' },
    { name: 'Safety Equipment & PPE', slug: 'safety-ppe', description: 'Factory compliance helmets, vests & fire safety gear' },
    { name: 'Hospitality & Office Furniture', slug: 'office-furniture', description: 'Ergonomic corporate desks, modular storage & contract seating' },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, isActive: true },
      create: cat,
    });
  }

  const org = await prisma.organization.upsert({
    where: { slug: 'bengal-corrugation-works' },
    update: {},
    create: {
      slug: 'bengal-corrugation-works',
      type: OrgType.SUPPLIER,
      legalName: 'Bengal Corrugation Works Ltd.',
      tradeName: 'Bengal Corrugation Works',
      kybStatus: KybStatus.VERIFIED,
      city: 'Dhaka',
      factoryAddress: 'Tejgaon Industrial Area, Dhaka',
      annualCapacity: '400,000 cartons/month',
      onTimeDeliveryRate: 98.4,
      rating: 4.9,
      totalOrders: 142,
      bannerUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=85',
    },
  });

  const pkgCat = await prisma.category.findUniqueOrThrow({ where: { slug: 'packaging' } });
  const txtCat = await prisma.category.findUniqueOrThrow({ where: { slug: 'textiles' } });
  const hwCat = await prisma.category.findUniqueOrThrow({ where: { slug: 'hardware' } });
  const itCat = await prisma.category.findUniqueOrThrow({ where: { slug: 'corporate-it' } });

  const seedProducts = [
    {
      categoryId: pkgCat.id,
      slug: '5-ply-export-kraft-carton',
      sku: 'PKG-KRF-500',
      title: '5-Ply Export Corrugated Carton',
      materialOrSpec: '350 GSM Virgin Kraft · Moisture Sealed',
      shortSummary: 'Heavy-duty BC-flute export corrugated shipping box engineered for RMG and FMCG freight.',
      specifications: { 'Board Grade': '5-Ply BC Flute · 350 GSM', Dimensions: '450 x 350 x 300 mm', 'Burst Strength': '18.5 kg/cm²' },
      unitOfMeasure: 'pc',
      moq: 500,
      sampleAvailable: true,
      samplePrice: 120,
      leadTimeDays: 6,
      incoterms: Incoterms.EXW,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=900&q=85',
      tiers: [{ minQty: 500, maxQty: 1999, unitPrice: 54 }, { minQty: 2000, maxQty: 4999, unitPrice: 46 }, { minQty: 5000, maxQty: null, unitPrice: 39 }],
    },
    {
      categoryId: txtCat.id,
      slug: 'organic-twill-cotton-roll',
      sku: 'TXT-TWL-300',
      title: 'Organic Brushed Cotton Twill Roll',
      materialOrSpec: '280 GSM · Reactive Vat Dyed',
      shortSummary: 'Sanforized combed ring-spun twill woven to OEKO-TEX Standard 100 export grades.',
      specifications: { Composition: '100% Combed Organic Cotton', Width: '58 in · 280 GSM', Shrinkage: '< 2.0%' },
      unitOfMeasure: 'yd',
      moq: 300,
      sampleAvailable: true,
      samplePrice: 450,
      leadTimeDays: 10,
      incoterms: Incoterms.FOB,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=85',
      tiers: [{ minQty: 300, maxQty: 999, unitPrice: 340 }, { minQty: 1000, maxQty: 2999, unitPrice: 305 }, { minQty: 3000, maxQty: null, unitPrice: 278 }],
    },
    {
      categoryId: hwCat.id,
      slug: 'ss316-flange-bolt-assembly',
      sku: 'HRD-316-2K',
      title: 'SS316 Precision Flange Bolt Set',
      materialOrSpec: 'Marine Grade Stainless · DIN 933',
      shortSummary: 'AISI 316L corrosion-resistant fastener assembly delivered with mill batch test certificate.',
      specifications: { Alloy: 'AISI 316L Stainless Steel', Thread: 'M10 x 45mm Coarse', Tensile: 'A4-80 Certified' },
      unitOfMeasure: 'set',
      moq: 1000,
      sampleAvailable: false,
      leadTimeDays: 5,
      incoterms: Incoterms.EXW,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=900&q=85',
      tiers: [{ minQty: 1000, maxQty: 4999, unitPrice: 28 }, { minQty: 5000, maxQty: 14999, unitPrice: 23 }, { minQty: 15000, maxQty: null, unitPrice: 19 }],
    },
    {
      categoryId: itCat.id,
      slug: 'minimal-oak-acoustic-desk-pod',
      sku: 'OFC-OAK-020',
      title: 'Architectural Oak & Steel Workstation',
      materialOrSpec: 'Powder-Coated Frame · Solid Veneer',
      shortSummary: 'Acoustic corporate workstation engineered with concealed cable trays for studio deployments.',
      specifications: { Surface: '1600 x 800 mm Matte Oak', Load: '140 kg Static Frame', Warranty: '5-Year Guarantee' },
      unitOfMeasure: 'unit',
      moq: 10,
      sampleAvailable: true,
      samplePrice: 26000,
      leadTimeDays: 14,
      incoterms: Incoterms.DDP,
      isFeatured: true,
      imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=85',
      tiers: [{ minQty: 10, maxQty: 24, unitPrice: 24500 }, { minQty: 25, maxQty: 74, unitPrice: 22100 }, { minQty: 75, maxQty: null, unitPrice: 19800 }],
    },
  ];

  for (const p of seedProducts) {
    const existing = await prisma.catalogProduct.findUnique({ where: { slug: p.slug } });
    if (existing) continue;
    await prisma.catalogProduct.create({
      data: {
        organizationId: org.id,
        categoryId: p.categoryId,
        slug: p.slug,
        sku: p.sku,
        title: p.title,
        materialOrSpec: p.materialOrSpec,
        shortSummary: p.shortSummary,
        specifications: p.specifications,
        unitOfMeasure: p.unitOfMeasure,
        moq: p.moq,
        sampleAvailable: p.sampleAvailable,
        samplePrice: p.samplePrice ?? null,
        leadTimeDays: p.leadTimeDays,
        incoterms: p.incoterms,
        isFeatured: p.isFeatured,
        images: { create: [{ imageUrl: p.imageUrl, thumbnailUrl: p.imageUrl, angleTag: ProductAngleTag.STUDIO, order: 0 }] },
        priceTiers: { create: p.tiers },
      },
    });
  }
  await seedB2bDefaults(prisma);
  console.log('[CatalogSeed] Seeded B2B categories, verified supplier, 4 showcase SKUs, CMS & subscription plans.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
