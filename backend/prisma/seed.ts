import 'dotenv/config';
import { AdminRole, PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/marketplace_db?schema=public';
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const LEGACY_DIGITAL_CATEGORY_SLUGS = [
  'software-web-development',
  'ai-data-engineering',
  'ui-ux-product-design',
  'cybersecurity-systems',
  'writing-translation',
  'marketing-growth',
];

async function main() {
  const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || 'admin@marketplace.com').toLowerCase();
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'Admin@12345678!';
  const adminName = process.env.INITIAL_ADMIN_NAME || 'Super Administrator';

  console.log(`[Seed] Checking for initial Super Admin at ${adminEmail}...`);

  const existingAdmin = await prisma.admin.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    const admin = await prisma.admin.create({
      data: {
        email: adminEmail,
        passwordHash,
        name: adminName,
        role: AdminRole.SUPER_ADMIN,
        isActive: true,
      },
    });
    console.log(`[Seed] Successfully created Super Admin: [${admin.email}] (Role: ${admin.role})`);
  } else {
    console.log(`[Seed] Super Admin [${adminEmail}] already exists. Skipping.`);
  }

  // Prune irrelevant legacy digital categories, jobs, withdrawals, governance items, and digital demo accounts
  const legacyJobCategoryNames = [
    'AI & Data Engineering',
    'Software & Web Development',
    'UI/UX & Product Design',
    'Cybersecurity & Systems',
    'Writing & Translation',
    'Marketing & Growth',
  ];
  const legacyOrgSlugs = [
    'ai-llm-solutions-engineer-pytorch-rag',
    'bengal-corrugation-works',
    'bongo-streaming-media',
    'brain-station-23-enterprise',
    'brand-identity-visual-identity-designer',
    'chaldal-tech-ventures',
    'daraz-operations-bd',
    'database-architect-postgresql-performance-specialist',
    'e2esupplier9255-8g86',
    'grameenphone-fintech-lab',
    'growth-marketing-technical-seo-strategist',
    'lead-cloud-devops-infrastructure-architect',
    'lead-technical-writer-api-documentation-specialist',
    'pathao-logistics-digital',
    'principal-full-stack-engineer-next-js-architect',
    'senior-cross-platform-mobile-app-developer',
    'senior-cybersecurity-penetration-testing-specialist',
    'senior-frontend-micro-animation-specialist',
    'senior-qa-automation-test-lead',
    'senior-ui-ux-design-systems-lead',
    'sheba-xyz-services',
    'shikho-edtech-solutions',
    'shohoz-cloud-labs',
    'staff-data-engineer-etl-pipeline-specialist',
    'tigerit-systems',
    'web3-protocol-smart-contract-security-auditor',
  ];
  const legacyDemoUserEmails = [
    'cloud.labs@shohoz.com',
    'digital@pathao.com',
    'digital@sheba.xyz',
    'enterprise@brainstation-23.com',
    'enterprise@tigerit.com',
    'fintech.lab@grameenphone.com',
    'ops@daraz.com.bd',
    'platform@shikho.com',
    'streaming@bongobd.com',
    'tech@chaldal.com',
  ];

  await prisma.catalogProduct.deleteMany({
    where: { category: { slug: { in: LEGACY_DIGITAL_CATEGORY_SLUGS } } },
  });
  await prisma.job.deleteMany({
    where: {
      OR: [
        { category: { slug: { in: LEGACY_DIGITAL_CATEGORY_SLUGS } } },
        { categoryName: { in: legacyJobCategoryNames } },
        { categoryId: null },
        { slug: 'erp-qc-telemetry-integration-savoy' },
      ],
    },
  });
  await prisma.withdrawal.deleteMany({});
  await prisma.adminActionRequest.deleteMany({});
  await prisma.organization.deleteMany({
    where: { slug: { in: legacyOrgSlugs } },
  });
  await prisma.user.deleteMany({
    where: {
      OR: [
        { email: { endsWith: '@marketplace.talent' } },
        { email: { in: legacyDemoUserEmails } },
      ],
    },
  });
  await prisma.category.deleteMany({
    where: { slug: { in: LEGACY_DIGITAL_CATEGORY_SLUGS } },
  });

  // --- Seed Pure Industrial & Wholesale B2B Categories & SubCategories ---
  console.log('[Seed] Seeding platform Industrial B2B Categories and SubCategories...');

  const INITIAL_CATEGORIES = [
    {
      name: 'Packaging & Corrugated',
      slug: 'packaging',
      headline: 'Export Cartons, Bio-Poly Mailers & Stretch Film',
      description:
        'FSC-certified double-wall kraft shippers, tamper-evident biodegradable courier pouches, BOPP container tapes, and LLDPE pallet films built to 32–44 ECT container specs.',
      imageUrl: '/images/studio/kraft-cartons.jpg',
      specs: ['350 GSM Virgin Kraft', '70u Bio-LDPE Film', 'ISO 9001 & FSC'],
      displayOrder: 1,
      subCategories: [
        { name: 'Export Corrugated Cartons', slug: 'export-corrugated-cartons', description: '5-ply BC flute 32–44 ECT virgin kraft export shipping boxes.' },
        { name: 'Bio-Poly & Courier Mailers', slug: 'bio-poly-courier-mailers', description: 'Compostable co-extruded LDPE and tamper-evident shipping pouches.' },
        { name: 'Pallet Stretch Wrap & Strapping', slug: 'pallet-stretch-wrap-strapping', description: 'Heavy-duty LLDPE cast stretch film, angle boards, and PET strapping.' },
        { name: 'Custom Die-Cut Boxes', slug: 'custom-die-cut-boxes', description: 'Precision CNC die-cut industrial partitions, inserts, and retail outer cartons.' },
      ],
    },
    {
      name: 'Textiles & RMG Trim',
      slug: 'textiles',
      headline: 'Organic Twills, Pique Knits & Ultrasonic Damask Labels',
      description:
        'OEKO-TEX Standard 100 Class I combed cotton weaves, reactive vat-dyed polo pique, and 100D soft ultrasonic garment neck labels from Tier-1 audited textile mills.',
      imageUrl: '/images/studio/cotton-twill.jpg',
      specs: ['OEKO-TEX Class I', '< 2.0% Sanforized Shrinkage', 'GOTS Certified'],
      displayOrder: 2,
      subCategories: [
        { name: 'Woven Cotton Twills', slug: 'woven-cotton-twills', description: 'Sanforized combed ring-spun twill weaves reactive vat dyed.' },
        { name: 'Polo & Jersey Knits', slug: 'polo-jersey-knits', description: 'Double-mercerized 220 GSM pique knits and interlock fabric lots.' },
        { name: 'Damask & Satin Neck Labels', slug: 'damask-satin-neck-labels', description: 'Ultrasonic laser-sealed 100D woven care and main neck labels.' },
        { name: 'Garment Zippers, Buttons & Trims', slug: 'garment-zippers-buttons-trims', description: 'Nickel-free YKK-grade zippers, snap buttons, and twill tapes.' },
      ],
    },
    {
      name: 'Industrial Hardware & Fasteners',
      slug: 'hardware',
      headline: 'SS316L Flanges, 6061-T6 Fasteners & Brass Manifolds',
      description:
        'ASME B16.5 forged stainless weld-neck flanges, DIN 933 anodized hex bolts, and steam manifold blocks supplied with EN 10204 3.1 mill metallurgical certificates.',
      imageUrl: '/images/studio/anodized-fasteners.jpg',
      specs: ['AISI 316L / 6061-T6', 'EN 10204 3.1 Certs', '100% PMI Tested'],
      displayOrder: 3,
      subCategories: [
        { name: 'SS316 Flanges & Fittings', slug: 'ss316-flanges-fittings', description: 'Forged ANSI Class 150 weld-neck stainless pipeline flanges.' },
        { name: 'Anodized Hex Fasteners & Bolts', slug: 'anodized-hex-fasteners', description: 'DIN 933 metric hex flange fasteners with EN 10204 3.1 mill certificates.' },
        { name: 'Steam & Brass Valve Manifolds', slug: 'steam-brass-valve-manifolds', description: 'CZ121 high-pressure steam distribution blocks for finishing machinery.' },
        { name: 'CNC Turned Components', slug: 'cnc-turned-components', description: 'Custom 5-axis machined brackets, bushings, and shaft assemblies.' },
      ],
    },
    {
      name: 'Corporate IT & Workspaces',
      slug: 'corporate-it',
      headline: 'Acoustic Workstation Pods & Modular Office Systems',
      description:
        'Commercial powder-coated steel engineering pods with concealed UL-rated power rails and NRC 0.85 recycled PET acoustic screens.',
      imageUrl: '/images/studio/acoustic-workstation.jpg',
      specs: ['NRC 0.85 PET Acoustic', '140kg Static Frame', '5-Yr Warranty'],
      displayOrder: 4,
      subCategories: [
        { name: 'Acoustic Workstation Pods', slug: 'acoustic-workstation-pods', description: 'Modular engineering & procurement desks with NRC 0.85 acoustic dividers.' },
        { name: 'Dual Monitor & Ergonomic Mounts', slug: 'dual-monitor-ergonomic-mounts', description: 'Gas-spring multi-display workstation arms and VESA brackets.' },
        { name: 'Commercial POS & AIDC Scanners', slug: 'commercial-pos-aidc-scanners', description: 'Warehouse barcode terminals, RFID gates, and label printers.' },
        { name: 'Server Rack & Structured Cabling', slug: 'server-rack-cabling', description: 'TIA-rated Cat6a cabinets and industrial PoE distribution panels.' },
      ],
    },
    {
      name: 'Safety Equipment & PPE',
      slug: 'safety-ppe',
      headline: 'AQL 2.5 Warehouse Inspection Kits & EN 20471 Workwear',
      description:
        'Turnkey factory QA floor compliance kits pairing ANSI/EN 397 hardhats, high-visibility vests, optical thread counters, and pull-force test gauges.',
      imageUrl: '/images/studio/warehouse-inspection.jpg',
      specs: ['EN 397 & EN 20471', 'AQL 2.5 Calibrated', 'Serialized QC Kits'],
      displayOrder: 5,
      subCategories: [
        { name: 'AQL & QC Inspection Kits', slug: 'aql-qc-inspection-kits', description: 'Calibrated thread counters, pull-force gauges, and inspection compliance kits.' },
        { name: 'EN 20471 Hi-Vis Workwear', slug: 'en-20471-hi-vis-workwear', description: 'Reflective warehouse vests, flame-retardant coveralls, and lab coats.' },
        { name: 'Industrial Helmets & Gloves', slug: 'industrial-helmets-gloves', description: 'ANSI cut-resistant nitrile gloves and UV-stabilized safety helmets.' },
        { name: 'Fire Suppression & Spill Kits', slug: 'fire-suppression-spill-kits', description: 'UL-listed CO2 extinguishers, chemical absorbents, and eyewash stations.' },
      ],
    },
    {
      name: 'Hospitality & Office Furniture',
      slug: 'office-furniture',
      headline: 'BIFMA X5.1 Ergonomic Chairs & ESD QC Packing Benches',
      description:
        'Full-shift breathable elastomer mesh task seating and heavy-duty anti-static factory folding workbenches engineered for industrial hubs and studio floors.',
      imageUrl: '/images/studio/ergonomic-chair.jpg',
      specs: ['ANSI / BIFMA X5.1', '400kg Bench Rating', 'DDP Installation'],
      displayOrder: 6,
      subCategories: [
        { name: 'BIFMA Task & Conference Chairs', slug: 'bifma-task-conference-chairs', description: 'Commercial synchronous mesh task seating with 150kg hydraulic cylinders.' },
        { name: 'ESD Factory Packing Benches', slug: 'esd-factory-packing-benches', description: 'Anti-static apparel QA folding tables with overhead 4000K daylight bars.' },
        { name: 'Modular Steel Archive Racks', slug: 'modular-steel-archive-racks', description: 'Heavy-gauge slotted-angle shelving and pallet racking systems.' },
        { name: 'Executive Contract Desking', slug: 'executive-contract-desking', description: 'Acoustic boardroom tables and custom timber-steel office systems.' },
      ],
    },
    {
      name: 'Logistics, QC & Compliance',
      slug: 'logistics-qc',
      headline: 'Pre-Shipment AQL Audits, Lab Tensile Testing & Freight',
      description:
        'Turnkey third-party AQL 2.5 carton audit packages, ISO 105 & ECT laboratory testing protocols, and bonded FOB/CIF/DDP freight forwarding.',
      imageUrl: '/images/studio/packaging-pallets.jpg',
      specs: ['AQL 2.5 Audited', 'ISO 17025 Testing', 'FOB / CIF / DDP'],
      displayOrder: 7,
      subCategories: [
        { name: 'AQL 2.5 Pre-Shipment Inspection', slug: 'aql-pre-shipment-inspection', description: 'Third-party factory batch counting, drop testing, and carton audit reports.' },
        { name: 'Lab Tensile & GSM Testing', slug: 'lab-tensile-gsm-testing', description: 'ISO 105 wash fastness, burst strength, and ECT compression verification.' },
        { name: 'Customs & Freight Forwarding', slug: 'customs-freight-forwarding', description: 'Incoterms FOB/CIF/DDP container consolidation and bill of lading clearing.' },
        { name: 'ERP & Warehouse Telemetry', slug: 'erp-warehouse-telemetry', description: 'Purchase Order EDI webhooks, barcode WMS, and automated GRN reporting.' },
      ],
    },
  ];

  for (const catData of INITIAL_CATEGORIES) {
    const category = await prisma.category.upsert({
      where: { slug: catData.slug },
      update: {
        name: catData.name,
        headline: catData.headline,
        description: catData.description,
        imageUrl: catData.imageUrl,
        specs: catData.specs,
        displayOrder: catData.displayOrder,
        isActive: true,
      },
      create: {
        name: catData.name,
        slug: catData.slug,
        headline: catData.headline,
        description: catData.description,
        imageUrl: catData.imageUrl,
        specs: catData.specs,
        displayOrder: catData.displayOrder,
        isActive: true,
      },
    });

    for (const sub of catData.subCategories) {
      await prisma.subCategory.upsert({
        where: {
          categoryId_slug: {
            categoryId: category.id,
            slug: sub.slug,
          },
        },
        update: {
          name: sub.name,
          description: sub.description,
          isActive: true,
        },
        create: {
          categoryId: category.id,
          name: sub.name,
          slug: sub.slug,
          description: sub.description,
          isActive: true,
        },
      });
    }
  }

  console.log(`[Seed] Seeded ${INITIAL_CATEGORIES.length} industrial B2B categories with subcategories.`);

  // --- Replace Legacy Digital Skills with Industrial B2B Engineering & Compliance Specs ---
  const INITIAL_SKILLS: Array<{ name: string; slug: string; category: string }> = [
    // Packaging & CAD
    { name: '5-Ply Corrugated Dieline CAD', slug: 'corrugated-dieline-cad', category: 'Packaging / Structural CAD' },
    { name: 'ECT & Burst Compression Testing', slug: 'ect-burst-testing', category: 'Packaging / Testing' },
    { name: 'ISTA 3A Transit Drop Testing', slug: 'ista-3a-drop-testing', category: 'Packaging / Testing' },
    { name: 'FSC & Recycled Kraft Sourcing', slug: 'fsc-kraft-sourcing', category: 'Packaging / Materials' },
    { name: 'Bio-LDPE Extrusion Film Spec', slug: 'bio-ldpe-film-spec', category: 'Packaging / Materials' },
    { name: 'Palletization & Container Load Planning', slug: 'pallet-container-planning', category: 'Packaging / Freight' },

    // Textiles & OEKO-TEX
    { name: 'OEKO-TEX Standard 100 Auditing', slug: 'oeko-tex-100-auditing', category: 'Textiles / Compliance' },
    { name: 'GOTS Organic Cotton Traceability', slug: 'gots-cotton-traceability', category: 'Textiles / Compliance' },
    { name: 'Reactive Vat Dye Lab Dip Matching', slug: 'reactive-dye-lab-dip', category: 'Textiles / Production' },
    { name: 'GSM Weight & Sanforized Shrinkage QA', slug: 'gsm-shrinkage-qa', category: 'Textiles / Quality' },
    { name: 'ISO 105 Wash Colorfastness', slug: 'iso-105-colorfastness', category: 'Textiles / Quality' },
    { name: 'Ultrasonic Damask Label Tooling', slug: 'ultrasonic-label-tooling', category: 'Textiles / Trims' },

    // Compliance, Hardware & PPE
    { name: 'AQL 2.5 Final Random Inspection', slug: 'aql-25-final-inspection', category: 'Compliance / Quality' },
    { name: 'ISO 9001:2015 Factory QMS Audit', slug: 'iso-9001-qms-audit', category: 'Compliance / Quality' },
    { name: 'EN 10204 3.1 Mill Test Certification', slug: 'en-10204-31-mtc', category: 'Compliance / Metallurgy' },
    { name: 'ASME B16.5 Flange Tolerance QA', slug: 'asme-b165-flange-qa', category: 'Compliance / Metallurgy' },
    { name: 'ANSI / BIFMA X5.1 Load Verification', slug: 'bifma-x51-verification', category: 'Compliance / Furniture' },
    { name: 'EN 397 & EN 20471 PPE Certification', slug: 'en-ppe-certification', category: 'Compliance / Safety' },
    { name: 'Factory Accord Fire & Electrical Audit', slug: 'factory-fire-electrical-audit', category: 'Compliance / Safety' },
    { name: 'Lean Six Sigma Manufacturing Yield', slug: 'lean-six-sigma-yield', category: 'Compliance / Quality' },

    // Logistics & ERP
    { name: 'Incoterms 2020 (EXW / FOB / CIF / DDP)', slug: 'incoterms-2020-logistics', category: 'Logistics / Trade' },
    { name: 'Customs HS Code Classification', slug: 'customs-hs-classification', category: 'Logistics / Trade' },
    { name: 'Ocean LCL & FCL Freight Brokerage', slug: 'ocean-fcl-freight-brokerage', category: 'Logistics / Trade' },
    { name: 'Commercial Invoice & Packing List Prep', slug: 'commercial-invoice-packing-list', category: 'Logistics / Documentation' },
    { name: 'ERP PO & GRN Webhook Integration', slug: 'erp-po-grn-webhooks', category: 'Logistics / ERP' },
    { name: 'Barcode WMS & RFID Inventory Sync', slug: 'barcode-wms-rfid-sync', category: 'Logistics / ERP' },
    { name: 'Supplier Capacity & SLA Monitoring', slug: 'supplier-capacity-sla', category: 'Logistics / ERP' },
    { name: 'Multi-Vendor Sealed Tender Analysis', slug: 'sealed-tender-analysis', category: 'Logistics / Procurement' },
  ];

  const targetSkillSlugs = INITIAL_SKILLS.map((s) => s.slug);
  await prisma.skill.deleteMany({
    where: { slug: { notIn: targetSkillSlugs } },
  });

  for (const skill of INITIAL_SKILLS) {
    await prisma.skill.upsert({
      where: { slug: skill.slug },
      update: { name: skill.name, category: skill.category, isActive: true },
      create: { name: skill.name, slug: skill.slug, category: skill.category, isActive: true },
    });
  }

  console.log(`[Seed] Seeded ${INITIAL_SKILLS.length} industrial specification & compliance skills.`);

  // --- Seed Realistic Interconnected Industrial B2B & Inspection Services Data ---
  const { seedDemoData } = await import('./seed-demo-data.js');
  await seedDemoData();

  const { seedRealisticB2b } = await import('./seed-realistic-b2b.js');
  await seedRealisticB2b(prisma);
}

main()
  .catch((e) => {
    console.error('[Seed] Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
