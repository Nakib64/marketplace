import 'dotenv/config';
import {
  ContractStatus,
  JobStatus,
  PrismaClient,
  ProposalStatus,
  ReviewStatus,
  Role,
  WithdrawalMethod,
  WithdrawalStatus,
} from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/marketplace_db?schema=public';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

function daysAgo(days: number, hoursOffset = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(d.getHours() - hoursOffset);
  return d;
}

export async function seedDemoData() {
  console.log('[DemoSeed] Starting interconnected Industrial B2B USD demo seeding...');
  const defaultPasswordHash = await bcrypt.hash('Password@123', 10);

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    include: { subCategories: true },
  });
  if (categories.length === 0) {
    throw new Error('Industrial categories must be seeded first.');
  }

  const catMap = new Map<string, { id: string; name: string; subs: Array<{ id: string; name: string }> }>();
  for (const c of categories) {
    catMap.set(c.slug, {
      id: c.id,
      name: c.name,
      subs: c.subCategories.map((s) => ({ id: s.id, name: s.name })),
    });
  }

  const CLIENT_DEFS = [
    { email: 'sourcing@meridianpack.com', companyName: 'Meridian Consumer Packaging Inc.', slug: 'meridian-consumer-packaging', billingDetails: '320 W Monroe St, Chicago, IL · EIN 84-2291048', daysJoinedAgo: 28 },
    { email: 'procurement@northstarapparel.com', companyName: 'NorthStar Apparel Sourcing', slug: 'northstar-apparel-sourcing', billingDetails: '410 Peachtree St, Atlanta, GA · EIN 47-8821039', daysJoinedAgo: 25 },
    { email: 'ops@atlasindustrial.io', companyName: 'Atlas Industrial Supply Co.', slug: 'atlas-industrial-supply', billingDetails: '800 Woodward Ave, Detroit, MI · EIN 62-4491023', daysJoinedAgo: 23 },
    { email: 'supply@harborlogistics.com', companyName: 'Harbor Port Fulfillment', slug: 'harbor-port-fulfillment', billingDetails: '120 Bay St, Savannah, GA · EIN 55-1928374', daysJoinedAgo: 21 },
    { email: 'buying@nordicworkspaces.com', companyName: 'Nordic Corporate Workspaces', slug: 'nordic-corporate-workspaces', billingDetails: '505 Congress Ave, Austin, TX · EIN 73-9182045', daysJoinedAgo: 18 },
  ];

  const clientsMap = new Map<string, { user: any }>();
  for (const def of CLIENT_DEFS) {
    const user = await prisma.user.upsert({
      where: { email: def.email },
      update: { passwordHash: defaultPasswordHash, role: Role.CLIENT, isEmailVerified: true },
      create: { email: def.email, passwordHash: defaultPasswordHash, role: Role.CLIENT, isEmailVerified: true, createdAt: daysAgo(def.daysJoinedAgo) },
    });
    await prisma.clientProfile.upsert({
      where: { userId: user.id },
      update: { companyName: def.companyName, billingDetails: def.billingDetails },
      create: { userId: user.id, slug: def.slug, companyName: def.companyName, billingDetails: def.billingDetails },
    });
    clientsMap.set(def.email, { user });
  }

  const SPECIALIST_DEFS = [
    {
      email: 'carlos.mendoza@meridian.specialist',
      name: 'Carlos Mendoza',
      slug: 'carlos-mendoza-cad-pkg',
      title: 'Principal Structural Packaging & Corrugated CAD Engineer',
      description: '12 years designing 32/44 ECT corrugated export master cartons, ISTA-3A transit drop test simulations, and custom foam insert dielines.',
      hourlyRate: 75,
      skills: ['Corrugated Box CAD Structural Dielines', 'ECT / Burst Strength Compliance QA', 'Palletization & Container Cube Optimization'],
      country: 'United States',
      city: 'Chicago',
      daysJoinedAgo: 26,
    },
    {
      email: 'elena.korsakov@meridian.specialist',
      name: 'Elena Korsakov',
      slug: 'elena-korsakov-textile-qa',
      title: 'OEKO-TEX Textile Technologist & Mill Lab Dip Auditor',
      description: 'Specializes in reactive dye lab dip spectrophotometer verification, GOTS chain-of-custody audits, and 4-point fabric roll grading.',
      hourlyRate: 85,
      skills: ['OEKO-TEX Standard 100 Auditing', 'Reactive Vat Dye Lab Dip Matching', 'GSM Weight & Sanforized Shrinkage QA'],
      country: 'United States',
      city: 'Charlotte',
      daysJoinedAgo: 24,
    },
    {
      email: 'marcus.vance@meridian.specialist',
      name: 'Marcus Vance',
      slug: 'marcus-vance-metallurgy',
      title: 'ASME / ASTM Metallurgy & CNC Fastener Inspector',
      description: 'Conducts ultrasonic PMI alloy verification, EN 10204 3.1 MTC dossier audits, and dimensional CMM inspection for SS316/6061-T6 lots.',
      hourlyRate: 95,
      skills: ['EN 10204 3.1 Mill Test Certification', 'ASME B16.5 Flange Tolerance QA', 'AQL 2.5 Final Random Inspection'],
      country: 'United States',
      city: 'Detroit',
      daysJoinedAgo: 22,
    },
    {
      email: 'priya.nair@meridian.specialist',
      name: 'Priya Nair',
      slug: 'priya-nair-aql-inspection',
      title: 'Lead AQL 2.5 Pre-Shipment Quality & ISO Factory Auditor',
      description: 'On-site GRN sampling across footwear, apparel trim, PPE safety kits, and BIFMA commercial furniture containers prior to port gate-in.',
      hourlyRate: 65,
      skills: ['AQL 2.5 Final Random Inspection', 'ISO 9001:2015 Factory QMS Audit', 'ANSI / BIFMA X5.1 Load Verification'],
      country: 'United States',
      city: 'Savannah',
      daysJoinedAgo: 20,
    },
    {
      email: 'david.chen@meridian.specialist',
      name: 'David Chen',
      slug: 'david-chen-erp-webhooks',
      title: 'Supply Chain EDI, WMS Barcode & PO/GRN Webhook Architect',
      description: 'Integrates B2B Purchase Orders, automated GRN webhooks, Stripe settlement reconciliation, and HS code customs classification.',
      hourlyRate: 110,
      skills: ['ERP PO & GRN Webhook Integration', 'Barcode WMS & RFID Inventory Sync', 'Customs HS Code Classification'],
      country: 'United States',
      city: 'Austin',
      daysJoinedAgo: 19,
    },
    {
      email: 'hana.sato@meridian.specialist',
      name: 'Hana Sato',
      slug: 'hana-sato-freight-safety',
      title: 'Incoterms 2020 Ocean FCL Broker & PPE Safety Specialist',
      description: 'End-to-end FCL/LCL export documentation, Commercial Invoice & Packing List auditing, and EN 397 industrial PPE certification.',
      hourlyRate: 70,
      skills: ['Incoterms 2020 (EXW / FOB / CIF / DDP)', 'Commercial Invoice & Packing List Prep', 'EN 397 & EN 20471 PPE Certification'],
      country: 'United States',
      city: 'Seattle',
      daysJoinedAgo: 17,
    },
  ];

  const specialistsMap = new Map<string, { user: any; name: string }>();
  for (const s of SPECIALIST_DEFS) {
    const user = await prisma.user.upsert({
      where: { email: s.email },
      update: { passwordHash: defaultPasswordHash, role: Role.FREELANCER, isEmailVerified: true },
      create: { email: s.email, passwordHash: defaultPasswordHash, role: Role.FREELANCER, isEmailVerified: true, createdAt: daysAgo(s.daysJoinedAgo) },
    });
    await prisma.freelancerProfile.upsert({
      where: { userId: user.id },
      update: { title: s.title, description: s.description, hourlyRate: s.hourlyRate, skills: s.skills, country: s.country, city: s.city },
      create: { userId: user.id, slug: s.slug, title: s.title, description: s.description, hourlyRate: s.hourlyRate, skills: s.skills, country: s.country, city: s.city },
    });
    specialistsMap.set(s.email, { user, name: s.name });
  }

  const pkgCat = catMap.get('packaging')!;
  const txtCat = catMap.get('textiles')!;
  const hwCat = catMap.get('hardware')!;
  const ppeCat = catMap.get('safety-ppe')!;
  const furCat = catMap.get('office-furniture')!;
  const logCat = catMap.get('logistics-qc')!;

  const JOB_SPECS = [
    {
      key: 'b2b-job-1',
      clientEmail: 'sourcing@meridianpack.com',
      title: 'CAD Structural Dieline & 32 ECT Drop-Test Spec for Export Cartons',
      slug: 'cad-structural-dieline-32-ect-export-cartons',
      description: 'Engineer interlocking 5-ply virgin kraft master cartons with divider inserts meeting ISTA-3A pallet compression standards in USD turnkey scope.',
      category: pkgCat,
      subCategoryName: 'Export Corrugated Cartons',
      budget: 1800,
      skills: ['Corrugated Box CAD Structural Dielines', 'ECT / Burst Strength Compliance QA'],
      status: JobStatus.COMPLETED,
      specialistEmail: 'carlos.mendoza@meridian.specialist',
      contractStatus: ContractStatus.COMPLETED,
      daysAgoCreated: 22,
      daysAgoContract: 18,
      daysAgoCompleted: 7,
      clientReview: 'Exact tolerances on all fluted CAD files — passed container compression audit on the first mill sample run.',
    },
    {
      key: 'b2b-job-2',
      clientEmail: 'procurement@northstarapparel.com',
      title: 'OEKO-TEX Standard 100 & Reactive Dye Lot Spectrophotometer Audit',
      slug: 'oekotex-reactive-dye-lot-spectrophotometer-audit',
      description: 'Independent 4-point mill roll inspection and Delta-E color matching across 18,000 yards of combed 280 GSM cotton twill prior to FCL loading.',
      category: txtCat,
      subCategoryName: 'Woven Cotton Twills',
      budget: 2400,
      skills: ['OEKO-TEX Standard 100 Auditing', 'Reactive Vat Dye Lab Dip Matching'],
      status: JobStatus.COMPLETED,
      specialistEmail: 'elena.korsakov@meridian.specialist',
      contractStatus: ContractStatus.COMPLETED,
      daysAgoCreated: 20,
      daysAgoContract: 16,
      daysAgoCompleted: 5,
      clientReview: 'Caught a batch-3 weft shrinkage variance early and saved two weeks of rework before vessel cutoff.',
    },
    {
      key: 'b2b-job-3',
      clientEmail: 'ops@atlasindustrial.io',
      title: 'EN 10204 3.1 Ultrasonic Alloy & SS316L Flange PMI Verification',
      slug: 'en-10204-31-ultrasonic-ss316l-flange-verification',
      description: 'Verify chemical composition and hydrostatic seal machining tolerances across 500 ANSI B16.5 weld-neck pipeline flanges prior to escrow dispatch release.',
      category: hwCat,
      subCategoryName: 'SS316 Flanges & Fittings',
      budget: 3200,
      skills: ['EN 10204 3.1 Mill Test Certification', 'ASME B16.5 Flange Tolerance QA'],
      status: JobStatus.COMPLETED,
      specialistEmail: 'marcus.vance@meridian.specialist',
      contractStatus: ContractStatus.COMPLETED,
      daysAgoCreated: 18,
      daysAgoContract: 15,
      daysAgoCompleted: 4,
      clientReview: 'Thorough PMI report and laser bore trace delivered inside Workroom before the dispatch milestone unlocked.',
    },
    {
      key: 'b2b-job-4',
      clientEmail: 'supply@harborlogistics.com',
      title: 'AQL 2.5 Pre-Shipment Warehouse PPE Kit & Safety Compliance Audit',
      slug: 'aql-25-pre-shipment-warehouse-ppe-audit',
      description: 'Perform AQL 2.5 random sampling on 3,000 EN 397 hardhats and high-visibility vests, verifying barcode serialization and packing list counts.',
      category: ppeCat,
      subCategoryName: 'AQL & QC Inspection Kits',
      budget: 1450,
      skills: ['AQL 2.5 Final Random Inspection', 'EN 397 & EN 20471 PPE Certification'],
      status: JobStatus.IN_PROGRESS,
      specialistEmail: 'priya.nair@meridian.specialist',
      contractStatus: ContractStatus.FUNDED,
      daysAgoCreated: 10,
      daysAgoContract: 8,
    },
    {
      key: 'b2b-job-5',
      clientEmail: 'buying@nordicworkspaces.com',
      title: 'ANSI / BIFMA X5.1 Load Endurance Sign-Off for Commercial Seating Lot',
      slug: 'ansi-bifma-x51-commercial-seating-signoff',
      description: 'Audit gas cylinder Class-4 certifications and acoustic PET felt NRC 0.85 test certificates for a 150-unit headquarters office fitout.',
      category: furCat,
      subCategoryName: 'BIFMA Task & Conference Chairs',
      budget: 1950,
      skills: ['ANSI / BIFMA X5.1 Load Verification', 'ISO 9001:2015 Factory QMS Audit'],
      status: JobStatus.IN_PROGRESS,
      specialistEmail: 'priya.nair@meridian.specialist',
      contractStatus: ContractStatus.PENDING_APPROVAL,
      daysAgoCreated: 9,
      daysAgoContract: 6,
    },
    {
      key: 'b2b-job-6',
      clientEmail: 'sourcing@meridianpack.com',
      title: 'SAP / NetSuite Purchase Order & Stripe GRN Settlement Webhook Connector',
      slug: 'sap-netsuite-po-stripe-grn-webhook-connector',
      description: 'Build automated EDI / REST synchronization between Meridian Purchase Orders, GRN inspection events, and ERP general ledger cost centers.',
      category: logCat,
      subCategoryName: 'ERP & Warehouse Telemetry',
      budget: 4500,
      skills: ['ERP PO & GRN Webhook Integration', 'Commercial Invoice & Packing List Prep'],
      status: JobStatus.OPEN,
      daysAgoCreated: 4,
    },
    {
      key: 'b2b-job-7',
      clientEmail: 'procurement@northstarapparel.com',
      title: 'Incoterms 2020 CIF Customs HS Code Audit & Container Space Planning',
      slug: 'incoterms-2020-cif-hs-code-container-planning',
      description: 'Optimize 40ft HC container pallet stacking across cartons, damask labels, and twill fabric rolls with harmonized tariff classification.',
      category: logCat,
      subCategoryName: 'Customs & Freight Forwarding',
      budget: 1200,
      skills: ['Incoterms 2020 (EXW / FOB / CIF / DDP)', 'Customs HS Code Classification'],
      status: JobStatus.OPEN,
      daysAgoCreated: 2,
    },
  ];

  for (const jSpec of JOB_SPECS) {
    const clientData = clientsMap.get(jSpec.clientEmail);
    if (!clientData) continue;
    const sub = jSpec.category.subs.find((s) => s.name === jSpec.subCategoryName);

    const job = await prisma.job.upsert({
      where: { slug: jSpec.slug },
      update: {
        title: jSpec.title,
        description: jSpec.description,
        categoryId: jSpec.category.id,
        categoryName: jSpec.category.name,
        subCategoryId: sub ? sub.id : null,
        subCategoryName: sub ? sub.name : null,
        budget: jSpec.budget,
        skills: jSpec.skills,
        status: jSpec.status,
      },
      create: {
        clientId: clientData.user.id,
        slug: jSpec.slug,
        title: jSpec.title,
        description: jSpec.description,
        categoryId: jSpec.category.id,
        categoryName: jSpec.category.name,
        subCategoryId: sub ? sub.id : null,
        subCategoryName: sub ? sub.name : null,
        budget: jSpec.budget,
        skills: jSpec.skills,
        status: jSpec.status,
        createdAt: daysAgo(jSpec.daysAgoCreated),
      },
    });

    if (jSpec.specialistEmail) {
      const flData = specialistsMap.get(jSpec.specialistEmail);
      if (flData) {
        const prop = await prisma.proposal.upsert({
          where: { jobId_freelancerId: { jobId: job.id, freelancerId: flData.user.id } },
          update: { bidAmount: jSpec.budget, status: ProposalStatus.ACCEPTED, isViewed: true },
          create: {
            jobId: job.id,
            freelancerId: flData.user.id,
            bidAmount: jSpec.budget,
            coverLetter: `Full industrial verification & engineering scope for ${jSpec.title} covered under Meridian USD milestone escrow.`,
            status: ProposalStatus.ACCEPTED,
            isViewed: true,
            createdAt: daysAgo(jSpec.daysAgoContract || jSpec.daysAgoCreated, 2),
          },
        });

        const platformFee = Math.round(jSpec.budget * 0.05 * 100) / 100;
        const contract = await prisma.contract.upsert({
          where: { proposalId: prop.id },
          update: {
            escrowAmount: jSpec.budget,
            platformFee,
            status: jSpec.contractStatus,
            stripeSessionId: `cs_test_${job.id.slice(0, 10)}`,
          },
          create: {
            proposalId: prop.id,
            jobId: job.id,
            clientId: clientData.user.id,
            freelancerId: flData.user.id,
            escrowAmount: jSpec.budget,
            platformFee,
            status: jSpec.contractStatus!,
            stripeSessionId: `cs_test_${job.id.slice(0, 10)}`,
            createdAt: daysAgo(jSpec.daysAgoContract || jSpec.daysAgoCreated),
          },
        });

        if (jSpec.contractStatus === ContractStatus.COMPLETED && jSpec.clientReview) {
          await prisma.review.upsert({
            where: { contractId_reviewerId: { contractId: contract.id, reviewerId: clientData.user.id } },
            update: { feedback: jSpec.clientReview, rating: 5, status: ReviewStatus.PUBLISHED },
            create: {
              contractId: contract.id,
              reviewerId: clientData.user.id,
              revieweeId: flData.user.id,
              rating: 5,
              feedback: jSpec.clientReview,
              status: ReviewStatus.PUBLISHED,
              createdAt: daysAgo(jSpec.daysAgoCompleted || 3),
            },
          });
        }
      }
    }
  }

  // Seed clean USD Stripe Connect & ACH withdrawals for specialists
  const WITHDRAWALS = [
    { email: 'carlos.mendoza@meridian.specialist', amount: 850, method: WithdrawalMethod.STRIPE_CONNECT, accountNumber: 'acct_1QCarlosMendozaUSD', status: WithdrawalStatus.APPROVED, daysAgo: 5 },
    { email: 'elena.korsakov@meridian.specialist', amount: 1200, method: WithdrawalMethod.ACH, accountNumber: '121145349 / 88019204', status: WithdrawalStatus.APPROVED, daysAgo: 4 },
    { email: 'marcus.vance@meridian.specialist', amount: 1650, method: WithdrawalMethod.WIRE_TRANSFER, accountNumber: '021000021 / 77492011', status: WithdrawalStatus.PENDING, daysAgo: 1 },
  ];

  for (const w of WITHDRAWALS) {
    const fl = specialistsMap.get(w.email);
    if (!fl) continue;
    const existingCount = await prisma.withdrawal.count({ where: { freelancerId: fl.user.id, amount: w.amount } });
    if (existingCount === 0) {
      await prisma.withdrawal.create({
        data: {
          freelancerId: fl.user.id,
          amount: w.amount,
          method: w.method,
          accountNumber: w.accountNumber,
          status: w.status,
          createdAt: daysAgo(w.daysAgo),
        },
      });
    }
  }

  // Reconcile specialist profiles & USD wallets cleanly
  for (const [, { user }] of specialistsMap.entries()) {
    const completed = await prisma.contract.findMany({ where: { freelancerId: user.id, status: ContractStatus.COMPLETED } });
    const earnings = completed.reduce((sum, c) => sum + Number(c.escrowAmount) - Number(c.platformFee), 0);
    const withdrawn = (await prisma.withdrawal.findMany({ where: { freelancerId: user.id, status: WithdrawalStatus.APPROVED } }))
      .reduce((sum, w) => sum + Number(w.amount), 0);
    const walletBalance = Math.max(0, Math.round((earnings - withdrawn) * 100) / 100);
    const reviews = await prisma.review.findMany({ where: { revieweeId: user.id, status: ReviewStatus.PUBLISHED } });
    const rating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 4.9;

    await prisma.freelancerProfile.update({
      where: { userId: user.id },
      data: { totalProjects: completed.length, earnings, rating: Number(rating.toFixed(1)), totalReviews: reviews.length, successRate: 99 },
    });
    await prisma.user.update({ where: { id: user.id }, data: { walletBalance } });
  }

  for (const [, { user }] of clientsMap.entries()) {
    const jobsCount = await prisma.job.count({ where: { clientId: user.id } });
    const contracts = await prisma.contract.findMany({ where: { clientId: user.id, status: { in: [ContractStatus.FUNDED, ContractStatus.COMPLETED] } } });
    const totalSpent = contracts.reduce((s, c) => s + Number(c.escrowAmount), 0);
    await prisma.clientProfile.update({
      where: { userId: user.id },
      data: { totalJobPosts: jobsCount, totalSpent },
    });
  }

  console.log('[DemoSeed] SUCCESS! Clean Industrial B2B USD data seeded and reconciled.');
}

if (process.argv[1]?.endsWith('seed-demo-data.ts')) {
  seedDemoData()
    .catch((e) => {
      console.error('[DemoSeed] Failed with error:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
