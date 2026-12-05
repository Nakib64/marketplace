import 'dotenv/config';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import * as bcrypt from 'bcrypt';
import {
  AdminRole,
  BillingCycle,
  ContractStatus,
  DepositProofStatus,
  GovernanceActionStatus,
  GrnDecision,
  Incoterms,
  JobStatus,
  KybDocStatus,
  KybDocType,
  MessageType,
  MilestoneStatus,
  MilestoneTrigger,
  OrderPaymentMethod,
  OrderStatus,
  OrgRole,
  OrgType,
  PrismaClient,
  ProposalStatus,
  QuoteStatus,
  ReviewStatus,
  RfqStatus,
  RfqVisibility,
  Role,
  SubscriptionStatus,
  SubscriptionTierSlug,
  WithdrawalMethod,
  WithdrawalStatus,
} from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { seedCatalog } from './seed-catalog.js';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5433/marketplace_db?schema=public';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 86_400_000);
}

function computeAuditHash(
  prevHash: string,
  adminId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  details: string | null
): string {
  const canonical = [prevHash, adminId, action, targetType, targetId || '', details || ''].join('|');
  return crypto.createHash('sha256').update(canonical).digest('hex');
}

function ensureSampleKybPdf() {
  const kybDir = path.resolve(process.cwd(), 'uploads', 'kyb');
  fs.mkdirSync(kybDir, { recursive: true });
  const target = path.join(kybDir, 'meridian-sample-kyb.pdf');
  if (!fs.existsSync(target)) {
    const minimalPdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 96 >> stream
BT /F1 14 Tf 50 720 Td (MERIDIAN B2B KYB VERIFIED COMPLIANCE CERTIFICATE - USD ESCROW) Tj ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000387 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
455
%%EOF
`;
    fs.writeFileSync(target, minimalPdf, 'utf8');
  }
}

export async function seedRealisticB2b(client: PrismaClient = prisma) {
  console.log('[RealisticSeed] Ensuring sample compliance PDF and catalog...');
  ensureSampleKybPdf();

  // 1. Clean out synthetic 925555 E2E test records and stale pre-USD/BDT seed fixtures
  await client.purchaseOrder.deleteMany({
    where: {
      poNumber: {
        in: ['PO-2026-72469', 'PO-2026-5001', 'PO-2026-5002', 'PO-2026-5003', 'PO-2026-5004', 'PO-2026-5005', 'PO-2026-5006'],
      },
    },
  });
  await client.quote.deleteMany({
    where: { proformaNumber: { in: ['QT-2026-9001', 'QT-2026-9002', 'QT-2026-9003', 'QT-2026-9004'] } },
  });
  await client.rfq.deleteMany({
    where: { rfqNumber: { in: ['RFQ-2026-8315-C8', 'RFQ-2026-4003', 'RFQ-2026-4004', 'RFQ-2026-4005', 'RFQ-2026-4006'] } },
  });
  await client.catalogProduct.deleteMany({ where: { sku: 'E2E-SKU-925555' } });
  await client.bankAccount.deleteMany({
    where: {
      bankName: {
        in: [
          'BRAC Bank PLC',
          'Dutch-Bangla Bank PLC',
          'Prime Bank PLC',
          'Eastern Bank PLC',
          'The City Bank PLC',
          'Islami Bank Bangladesh PLC',
        ],
      },
    },
  });
  await client.kybDocument.deleteMany({
    where: {
      OR: [
        { documentNumber: { startsWith: 'BD-' } },
        { documentNumber: { startsWith: 'SOL-BRAC-' } },
        { title: { contains: 'Mushak', mode: 'insensitive' } },
      ],
    },
  });
  await client.user.deleteMany({
    where: { email: { in: ['e2e-buyer-925555@example.com', 'e2e-supplier-925555@example.com'] } },
  });
  await client.organization.deleteMany({
    where: { slug: { in: ['e2e-buyer-925555', 'e2ebuyer925555-f60d', 'e2e-supplier-925555'] } },
  });

  // 2. Seed B2B categories, 9 realistic organizations, 14 studio-imaged SKUs & rich HomepageCMS
  await seedCatalog(client);

  const passwordHash = await bcrypt.hash('Password@123', 10);
  const adminPasswordHash = await bcrypt.hash('Admin@12345678!', 10);

  // Ensure Super Admin + Finance Compliance Officer exist
  const superAdmin = await client.admin.upsert({
    where: { email: 'admin@marketplace.com' },
    update: { name: 'Super Administrator', role: AdminRole.SUPER_ADMIN, isActive: true },
    create: {
      email: 'admin@marketplace.com',
      passwordHash: adminPasswordHash,
      name: 'Super Administrator',
      role: AdminRole.SUPER_ADMIN,
      isActive: true,
    },
  });

  const complianceAdmin = await client.admin.upsert({
    where: { email: 'compliance@meridian.com.bd' },
    update: { name: 'Farhana Rahman (KYB & Risk Officer)', role: AdminRole.ADMIN, isActive: true },
    create: {
      email: 'compliance@meridian.com.bd',
      passwordHash: adminPasswordHash,
      name: 'Farhana Rahman (KYB & Risk Officer)',
      role: AdminRole.ADMIN,
      isActive: true,
    },
  });

  const orgBySlug = new Map<string, string>();
  const allOrgs = await client.organization.findMany();
  for (const o of allOrgs) orgBySlug.set(o.slug, o.id);

  const savoyOrgId = orgBySlug.get('savoy-knitwear-apparel')!;
  const bengalOrgId = orgBySlug.get('bengal-corrugated-mills')!;
  const twillOrgId = orgBySlug.get('narayanganj-fine-twill')!;
  const deltaOrgId = orgBySlug.get('delta-precision-alloy')!;
  const apexOrgId = orgBySlug.get('apex-studio-ergonomics')!;
  const safeguardOrgId = orgBySlug.get('safeguard-ppe-bd')!;
  const ctgPolyOrgId = orgBySlug.get('chittagong-poly-ind')!;
  const padmaOrgId = orgBySlug.get('padma-rmg-trims')!;
  const meghnaOrgId = orgBySlug.get('meghna-industrial-pack')!;
  const chaldalOrgId = orgBySlug.get('chaldal-tech-ventures') || savoyOrgId;
  const pathaoOrgId = orgBySlug.get('pathao-logistics-digital') || savoyOrgId;
  const darazOrgId = orgBySlug.get('daraz-operations-bd') || savoyOrgId;

  // 3. Upsert 1-Click Demo Users + Corporate Team + Supplier Owners
  async function upsertOrgUser(params: {
    email: string;
    role: Role;
    orgId: string;
    orgRole: OrgRole;
    approvalLimit?: number | null;
    walletBalance?: number;
    companyName?: string;
    freelancerTitle?: string;
  }) {
    const user = await client.user.upsert({
      where: { email: params.email },
      update: {
        role: params.role,
        passwordHash,
        isEmailVerified: true,
        activeOrganizationId: params.orgId,
        walletBalance: params.walletBalance ?? 0,
      },
      create: {
        email: params.email,
        passwordHash,
        role: params.role,
        isEmailVerified: true,
        activeOrganizationId: params.orgId,
        walletBalance: params.walletBalance ?? 0,
      },
    });

    await client.organizationMember.upsert({
      where: { organizationId_userId: { organizationId: params.orgId, userId: user.id } },
      update: { orgRole: params.orgRole, approvalLimit: params.approvalLimit ?? null, isActive: true },
      create: {
        organizationId: params.orgId,
        userId: user.id,
        orgRole: params.orgRole,
        approvalLimit: params.approvalLimit ?? null,
        isActive: true,
      },
    });

    if (params.role === Role.CLIENT && params.companyName) {
      const baseSlug = params.companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      await client.clientProfile.upsert({
        where: { userId: user.id },
        update: { companyName: params.companyName, rating: 4.9, totalReviews: 6 },
        create: {
          userId: user.id,
          slug: `${baseSlug}-${user.id.slice(0, 4)}`,
          companyName: params.companyName,
          billingDetails: `${params.companyName}, Corporate Trade Desk`,
          totalJobPosts: 3,
          totalSpent: 48500,
          rating: 4.9,
          totalReviews: 6,
        },
      });
    }

    if (params.role === Role.FREELANCER && params.freelancerTitle) {
      const baseSlug = params.email.split('@')[0].replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      await client.freelancerProfile.upsert({
        where: { userId: user.id },
        update: {
          title: params.freelancerTitle,
          rating: 4.9,
          successRate: 99,
          totalProjects: 18,
          earnings: 64200,
        },
        create: {
          userId: user.id,
          slug: `${baseSlug}-${user.id.slice(0, 4)}`,
          title: params.freelancerTitle,
          description:
            'ISO-audited export corrugated packaging engineering, structural CAD dielines, AQL 2.5 QA supervision, and ERP-integrated mill procurement.',
          hourlyRate: 85,
          skills: ['AQL 2.5 Final Random Inspection', 'ERP PO & GRN Webhook Integration', 'Corrugated Box CAD Structural Dielines'],
          country: 'United States',
          city: 'Chicago',
          totalProjects: 18,
          earnings: 64200,
          rating: 4.9,
          totalReviews: 12,
          successRate: 99,
        },
      });
    }

    return user;
  }

  // Primary 1-Click Login Accounts (matching LoginForm.tsx)
  const demoBuyer = await upsertOrgUser({
    email: 'nafiz2282@gmail.com',
    role: Role.CLIENT,
    orgId: savoyOrgId,
    orgRole: OrgRole.ORG_OWNER,
    approvalLimit: null,
    companyName: 'Savoy Knitwear & Apparel Exports Ltd.',
  });

  await upsertOrgUser({
    email: 'procurement@savoyknit.com.bd',
    role: Role.CLIENT,
    orgId: savoyOrgId,
    orgRole: OrgRole.PROCUREMENT_OFFICER,
    approvalLimit: 25000,
    companyName: 'Savoy Procurement Desk',
  });

  await upsertOrgUser({
    email: 'finance@savoyknit.com.bd',
    role: Role.CLIENT,
    orgId: savoyOrgId,
    orgRole: OrgRole.FINANCE_APPROVER,
    approvalLimit: 250000,
    companyName: 'Savoy Treasury & Audit',
  });

  const demoSupplier = await upsertOrgUser({
    email: 'nafizuddowla01@gmail.com',
    role: Role.FREELANCER,
    orgId: bengalOrgId,
    orgRole: OrgRole.ORG_OWNER,
    approvalLimit: null,
    walletBalance: 18500,
    freelancerTitle: 'Principal Packaging Engineer & Mill Operations Director',
  });

  await upsertOrgUser({
    email: 'sales@bengalcorrugated.com.bd',
    role: Role.FREELANCER,
    orgId: bengalOrgId,
    orgRole: OrgRole.SALES_MANAGER,
    approvalLimit: 50000,
    freelancerTitle: 'Enterprise B2B Account & Export Dispatch Lead',
  });

  const twillOwner = await upsertOrgUser({
    email: 'exports@narayanganjtwill.com.bd',
    role: Role.FREELANCER,
    orgId: twillOrgId,
    orgRole: OrgRole.ORG_OWNER,
    walletBalance: 24800,
    freelancerTitle: 'Textiles & OEKO-TEX Mill Merchandising Director',
  });

  const deltaOwner = await upsertOrgUser({
    email: 'sales@deltaprecision.com.bd',
    role: Role.FREELANCER,
    orgId: deltaOrgId,
    orgRole: OrgRole.ORG_OWNER,
    walletBalance: 11250,
    freelancerTitle: 'CNC Metallurgy & SS316 Process Hardware Engineer',
  });

  const apexOwner = await upsertOrgUser({
    email: 'projects@apexergo.com.bd',
    role: Role.FREELANCER,
    orgId: apexOrgId,
    orgRole: OrgRole.ORG_OWNER,
    walletBalance: 7600,
    freelancerTitle: 'Commercial Acoustic Fitout & Ergonomics Architect',
  });

  const safeguardOwner = await upsertOrgUser({
    email: 'qa@safeguardbd.com.bd',
    role: Role.FREELANCER,
    orgId: safeguardOrgId,
    orgRole: OrgRole.ORG_OWNER,
    walletBalance: 4400,
    freelancerTitle: 'ISO Warehouse Safety & AQL Compliance Lead',
  });

  const ctgPolyOwner = await upsertOrgUser({
    email: 'orders@ctgpolymer.com.bd',
    role: Role.FREELANCER,
    orgId: ctgPolyOrgId,
    orgRole: OrgRole.ORG_OWNER,
    walletBalance: 5890,
    freelancerTitle: 'Polymer Film Extrusion & Packaging Specialist',
  });

  await upsertOrgUser({
    email: 'kyb@padmaramg.com.bd',
    role: Role.FREELANCER,
    orgId: padmaOrgId,
    orgRole: OrgRole.ORG_OWNER,
    freelancerTitle: 'Garment Woven Labels & Trims Factory Manager',
  });

  await upsertOrgUser({
    email: 'kyb@meghnabox.com.bd',
    role: Role.FREELANCER,
    orgId: meghnaOrgId,
    orgRole: OrgRole.ORG_OWNER,
    freelancerTitle: 'Corrugated Carton Production Coordinator',
  });

  // Add portfolio showcase to demoSupplier if none exists yet
  const demoFp = await client.freelancerProfile.findUnique({ where: { userId: demoSupplier.id } });
  if (demoFp) {
    const existingPortfolioCount = await client.portfolioItem.count({ where: { freelancerProfileId: demoFp.id } });
    if (existingPortfolioCount === 0) {
      await client.portfolioItem.create({
        data: {
          freelancerProfileId: demoFp.id,
          title: 'Automated 5-Ply Export Carton Dieline & ECT Moisture Validation Suite',
          details:
            'Engineered humidity-sealed BC-flute shipping specifications for European RMG buyers, cutting transit crush claims by 94% across 480k monthly units.',
          liveLink: 'http://localhost:3000/suppliers/bengal-corrugated-mills',
          images: {
            create: [
              { imageUrl: '/images/studio/kraft-cartons.jpg', subtitle: '350 GSM Export Carton Stack', order: 0 },
              { imageUrl: '/images/studio/corrugator-mill.jpg', subtitle: 'Automated Tongi Corrugator Line', order: 1 },
            ],
          },
        },
      });
    }
  }

  // 4. Subscriptions across suppliers
  const freePlan = await client.subscriptionPlan.findUniqueOrThrow({ where: { slug: SubscriptionTierSlug.FREE } });
  const proPlan = await client.subscriptionPlan.findUniqueOrThrow({ where: { slug: SubscriptionTierSlug.VERIFIED_PRO } });
  const entPlan = await client.subscriptionPlan.findUniqueOrThrow({ where: { slug: SubscriptionTierSlug.ENTERPRISE } });

  const orgSubPlans = [
    { organizationId: bengalOrgId, planId: proPlan.id, cycle: BillingCycle.ANNUAL, inv: 'SUB-MRD-2026-01' },
    { organizationId: twillOrgId, planId: entPlan.id, cycle: BillingCycle.ANNUAL, inv: 'SUB-MRD-2026-02' },
    { organizationId: deltaOrgId, planId: proPlan.id, cycle: BillingCycle.MONTHLY, inv: 'SUB-MRD-2026-03' },
    { organizationId: apexOrgId, planId: proPlan.id, cycle: BillingCycle.ANNUAL, inv: 'SUB-MRD-2026-04' },
    { organizationId: safeguardOrgId, planId: freePlan.id, cycle: BillingCycle.MONTHLY, inv: 'SUB-MRD-2026-05' },
    { organizationId: ctgPolyOrgId, planId: freePlan.id, cycle: BillingCycle.MONTHLY, inv: 'SUB-MRD-2026-06' },
  ];

  for (const s of orgSubPlans) {
    await client.organizationSubscription.upsert({
      where: { organizationId: s.organizationId },
      update: { planId: s.planId, billingCycle: s.cycle, status: SubscriptionStatus.ACTIVE, currentPeriodEnd: daysFromNow(300) },
      create: {
        organizationId: s.organizationId,
        planId: s.planId,
        billingCycle: s.cycle,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: daysFromNow(300),
        paymentMethod: 'CORPORATE_EFT',
        invoiceNumber: s.inv,
      },
    });
  }

  // 5. KYB Documents & Corporate Bank Accounts (Verified orgs + Pending KYB queue)
  async function ensureKybDocs(
    organizationId: string,
    status: KybDocStatus,
    docs: Array<{ docType: KybDocType; title: string; docNo: string }>
  ) {
    const existingCount = await client.kybDocument.count({ where: { organizationId } });
    if (existingCount > 0) return;
    await client.kybDocument.createMany({
      data: docs.map((d) => ({
        organizationId,
        docType: d.docType,
        title: d.title,
        fileUrl: '/uploads/kyb/meridian-sample-kyb.pdf',
        documentNumber: d.docNo,
        expiresAt: daysFromNow(365),
        status,
        reviewedByAdminId: status === KybDocStatus.VERIFIED ? superAdmin.id : null,
      })),
    });
  }

  await ensureKybDocs(bengalOrgId, KybDocStatus.VERIFIED, [
    { docType: KybDocType.TRADE_LICENSE, title: 'DNCC Commercial Trade License 2026', docNo: 'TRAD/DSCC/048291/2026' },
    { docType: KybDocType.VAT_BIN, title: 'NBR BIN / Mushak Registration Certificate', docNo: '003819204-0102' },
    { docType: KybDocType.TIN, title: 'Corporate e-TIN Certificate (Gazipur)', docNo: '482910384712' },
    { docType: KybDocType.ISO_CERT, title: 'ISO 9001:2015 Corrugated Mill Quality Audit', docNo: 'ISO-9001-BD-8842' },
    { docType: KybDocType.BANK_SOLVENCY, title: 'The City Bank PLC Corporate Solvency Certificate', docNo: 'SOL-CBL-2026-412' },
  ]);

  await ensureKybDocs(savoyOrgId, KybDocStatus.VERIFIED, [
    { docType: KybDocType.TRADE_LICENSE, title: 'Savoy Knitwear Corporate Charter & Certificate', docNo: 'CORP-REG-081923-2026' },
    { docType: KybDocType.VAT_BIN, title: 'Savoy Apparel Tax / EIN Compliance Certificate', docNo: '94-7291837' },
    { docType: KybDocType.BANK_SOLVENCY, title: 'JPMorgan Chase Buyer Commercial Credit Line', docNo: 'SOL-JPM-2026-991' },
  ]);

  await ensureKybDocs(twillOrgId, KybDocStatus.VERIFIED, [
    { docType: KybDocType.TRADE_LICENSE, title: 'Fine Twill Manufacturing Business Registration', docNo: 'CORP-REG-091284-2026' },
    { docType: KybDocType.VAT_BIN, title: 'Export Tax & Customs Certificate', docNo: '88-2948172' },
    { docType: KybDocType.ISO_CERT, title: 'OEKO-TEX Standard 100 Mill Certificate', docNo: 'OEKO-USD-2026-119' },
  ]);

  await ensureKybDocs(deltaOrgId, KybDocStatus.VERIFIED, [
    { docType: KybDocType.TRADE_LICENSE, title: 'Delta Precision Manufacturing Permit', docNo: 'CORP-REG-074192-2026' },
    { docType: KybDocType.BSTI_CERT, title: 'Metallurgical Load & Corrosion Calibration Cert', docNo: 'ASTM-44910-2026' },
  ]);

  // Pending KYB Queue Documents for Admin /users/kyb review
  await ensureKybDocs(padmaOrgId, KybDocStatus.PENDING, [
    { docType: KybDocType.TRADE_LICENSE, title: 'Padma RMG Trims Registration Certificate 2026', docNo: 'CORP-REG-094812-2026' },
    { docType: KybDocType.VAT_BIN, title: 'Padma Commercial Tax Certificate', docNo: '47-8491023' },
    { docType: KybDocType.BANK_SOLVENCY, title: 'Mercury / Choice Bank Solvency Letter', docNo: 'SOL-MRC-2026-308' },
  ]);

  await ensureKybDocs(meghnaOrgId, KybDocStatus.PENDING, [
    { docType: KybDocType.TRADE_LICENSE, title: 'Meghna Box Industrial Registration', docNo: 'CORP-REG-067281-2026' },
    { docType: KybDocType.TIN, title: 'Meghna Corporate Tax ID Certificate', docNo: '31-0294857' },
  ]);

  async function ensureBankAccount(params: {
    organizationId: string;
    bankName: string;
    branchName: string;
    accountTitle: string;
    accountNumber: string;
    routingNumber: string;
    isVerified: boolean;
    isDefault: boolean;
  }) {
    const existing = await client.bankAccount.findFirst({
      where: { organizationId: params.organizationId, accountNumber: params.accountNumber },
    });
    if (existing) return existing;
    return client.bankAccount.create({ data: params });
  }

  const bengalBank = await ensureBankAccount({
    organizationId: bengalOrgId,
    bankName: 'Column N.A.',
    branchName: 'San Francisco Commercial Treasury, CA',
    accountTitle: 'Bengal Corrugated Mills Ltd.',
    accountNumber: '400982101441',
    routingNumber: '121145349',
    isVerified: true,
    isDefault: true,
  });

  await ensureBankAccount({
    organizationId: bengalOrgId,
    bankName: 'JPMorgan Chase Bank, N.A.',
    branchName: 'New York Commercial Banking',
    accountTitle: 'Bengal Corrugated Mills Ltd. (USD Export A/C)',
    accountNumber: '880044190211',
    routingNumber: '021000021',
    isVerified: true,
    isDefault: false,
  });

  await ensureBankAccount({
    organizationId: savoyOrgId,
    bankName: 'Citibank, N.A.',
    branchName: 'North America Trade Settlement',
    accountTitle: 'Savoy Knitwear & Apparel Exports Ltd.',
    accountNumber: '900128401772',
    routingNumber: '021000089',
    isVerified: true,
    isDefault: true,
  });

  const twillBank = await ensureBankAccount({
    organizationId: twillOrgId,
    bankName: 'Bank of America, N.A.',
    branchName: 'Charlotte Corporate Trade Hub, NC',
    accountTitle: 'Narayanganj Fine Twill & Trim Ltd.',
    accountNumber: '551099281048',
    routingNumber: '053000196',
    isVerified: true,
    isDefault: true,
  });

  await ensureBankAccount({
    organizationId: padmaOrgId,
    bankName: 'Mercury / Choice Financial Group',
    branchName: 'Commercial Treasury',
    accountTitle: 'Padma RMG Packaging & Trims Ltd.',
    accountNumber: '104107002918',
    routingNumber: '091311229',
    isVerified: false,
    isDefault: true,
  });

  // 6. Seed 6 Rich Multi-Line RFQs + Clarifications + Competing Vendor Quotes
  const pkgCat = await client.category.findUnique({ where: { slug: 'packaging' } });
  const txtCat = await client.category.findUnique({ where: { slug: 'textiles' } });
  const hwCat = await client.category.findUnique({ where: { slug: 'hardware' } });
  const itCat = await client.category.findUnique({ where: { slug: 'corporate-it' } });

  const kraftProd = await client.catalogProduct.findUnique({ where: { slug: '5-ply-export-kraft-carton' } });
  const mailerProd = await client.catalogProduct.findUnique({ where: { slug: 'matte-bio-poly-mailers' } });
  const labelProd = await client.catalogProduct.findUnique({ where: { slug: 'high-density-damask-woven-labels' } });
  const twillProd = await client.catalogProduct.findUnique({ where: { slug: 'organic-twill-cotton-roll' } });
  const boltProd = await client.catalogProduct.findUnique({ where: { slug: 'ss316-flange-bolt-assembly' } });
  const deskProd = await client.catalogProduct.findUnique({ where: { slug: 'minimal-oak-acoustic-desk-pod' } });
  const chairProd = await client.catalogProduct.findUnique({ where: { slug: 'bifma-pro-mesh-ergonomic-chair' } });
  const wrapProd = await client.catalogProduct.findUnique({ where: { slug: 'heavy-duty-export-pallet-wrap' } });
  const ppeProd = await client.catalogProduct.findUnique({ where: { slug: 'iso-warehouse-aql-inspection-kit' } });

  const savoyTenders = [
    {
      rfqNumber: 'RFQ-2026-4003',
      slug: 'savoy-q2-apparel-packaging-trim-boq',
      buyerOrgId: savoyOrgId,
      createdByUserId: demoBuyer.id,
      title: 'Q2 European Knitwear Export — Cartons, Bio Mailers & Damask Labels BOQ',
      notes: 'Requires FSC virgin kraft liner with moisture seal, biodegradable poly sample pouches, and OEKO-TEX woven main neck labels delivered to Tongi Export DC.',
      categoryId: pkgCat?.id || null,
      visibility: RfqVisibility.BROADCAST,
      deliveryCity: 'Newark, NJ',
      deliveryAddress: 'Savoy Apparel Consolidation Annex, Port Newark, NJ 07114',
      incoterms: Incoterms.EXW,
      bidDeadline: daysFromNow(8),
      deliveryDeadline: daysFromNow(22),
      isSealedBid: false,
      status: RfqStatus.UNDER_REVIEW,
      items: [
        {
          productId: kraftProd?.id || null,
          itemName: '5-Ply Export Corrugated Carton (350 GSM)',
          skuOrPartNo: 'MRD-PKG-104',
          specifications: '450x350x300 mm, 32 ECT BC Flute, Buyer Print Logo 2-Color',
          quantity: 3000,
          unitOfMeasure: 'pc',
          targetUnitPrice: 0.62,
          sortOrder: 0,
        },
        {
          productId: mailerProd?.id || null,
          itemName: 'Matte Bio-Poly Sample Mailer 350x450mm',
          skuOrPartNo: 'PKG-PLY-1K',
          specifications: '70 micron matte chalk bio-LDPE with destructible strip',
          quantity: 5000,
          unitOfMeasure: 'pc',
          targetUnitPrice: 0.25,
          sortOrder: 1,
        },
        {
          productId: labelProd?.id || null,
          itemName: 'High-Density Damask Woven Neck Labels',
          skuOrPartNo: 'TXT-LBL-5K',
          specifications: '100D matte black yarn on chalk base, ultrasonic laser border',
          quantity: 15000,
          unitOfMeasure: 'pc',
          targetUnitPrice: 0.05,
          sortOrder: 2,
        },
      ],
    },
    {
      rfqNumber: 'RFQ-2026-4004',
      slug: 'savoy-dhaka-merchandiser-studio-fitout',
      buyerOrgId: savoyOrgId,
      createdByUserId: demoBuyer.id,
      title: 'Merchandising Floor — Acoustic Workstations & BIFMA Seating',
      notes: 'Turnkey studio desk & ergonomic seating fitout for 24 merchandising officers. DDP warehouse installation included.',
      categoryId: itCat?.id || null,
      visibility: RfqVisibility.BROADCAST,
      deliveryCity: 'Chicago, IL',
      deliveryAddress: '1420 W Fulton Market, Procurement HQ, Chicago, IL 60607',
      incoterms: Incoterms.DDP,
      bidDeadline: daysFromNow(12),
      deliveryDeadline: daysFromNow(28),
      isSealedBid: true,
      status: RfqStatus.OPEN,
      items: [
        {
          productId: deskProd?.id || null,
          itemName: 'Architectural Oak & Steel Acoustic Workstation (1600mm)',
          skuOrPartNo: 'OFC-OAK-020',
          specifications: 'Matte Oak top, Obsidian CRCA frame, NRC 0.85 PET felt screen',
          quantity: 18,
          unitOfMeasure: 'unit',
          targetUnitPrice: 255,
          sortOrder: 0,
        },
        {
          productId: chairProd?.id || null,
          itemName: 'BIFMA X5.1 Synchronous Task Chair — Matte Charcoal',
          skuOrPartNo: 'FRN-CHR-050',
          specifications: 'Elastomer mesh back, aluminum base, 5-year warranty',
          quantity: 24,
          unitOfMeasure: 'unit',
          targetUnitPrice: 162,
          sortOrder: 1,
        },
      ],
    },
    {
      rfqNumber: 'RFQ-2026-4005',
      slug: 'pathao-hub-hardware-aql-kit-tender',
      buyerOrgId: pathaoOrgId,
      createdByUserId: demoBuyer.id,
      title: 'Regional Fulfillment Hubs — SS316 Rack Hardware & AQL Inspection Kits',
      notes: 'Required across regional sorting hubs with EN 10204 3.1 mill certificates.',
      categoryId: hwCat?.id || null,
      visibility: RfqVisibility.BROADCAST,
      deliveryCity: 'Savannah, GA',
      deliveryAddress: 'Gate 4, Savannah Port Distribution Park, Savannah, GA',
      incoterms: Incoterms.DDP,
      bidDeadline: daysFromNow(15),
      deliveryDeadline: daysFromNow(32),
      isSealedBid: false,
      status: RfqStatus.OPEN,
      items: [
        {
          productId: boltProd?.id || null,
          itemName: 'SS316 Precision Flange Bolt & M10 Anchor Lot',
          skuOrPartNo: 'HRD-316-2K',
          specifications: 'AISI 316L Grade A4-80 marine stainless steel fasteners',
          quantity: 6000,
          unitOfMeasure: 'pc',
          targetUnitPrice: 0.19,
          sortOrder: 0,
        },
        {
          productId: ppeProd?.id || null,
          itemName: 'Factory QA & AQL 2.5 Warehouse Inspection Compliance Kit',
          skuOrPartNo: 'PPE-AQL-100',
          specifications: 'EN 397 Helmet + EN 20471 Hi-Vis Vest + Thread Gauge',
          quantity: 50,
          unitOfMeasure: 'kit',
          targetUnitPrice: 29,
          sortOrder: 1,
        },
      ],
    },
    {
      rfqNumber: 'RFQ-2026-4006',
      slug: 'daraz-fulfillment-pallet-stretch-program',
      buyerOrgId: darazOrgId,
      createdByUserId: demoBuyer.id,
      title: 'Q1 Pallet Stretch Wrap & Export Carton Replenishment Program',
      notes: 'Annual contracted USD rate awarded following Q1 competitive quote review.',
      categoryId: pkgCat?.id || null,
      visibility: RfqVisibility.BROADCAST,
      deliveryCity: 'Detroit, MI',
      deliveryAddress: 'Ashland Logistics Fulfillment Campus, Detroit, MI',
      incoterms: Incoterms.EXW,
      bidDeadline: daysFromNow(-4),
      deliveryDeadline: daysFromNow(14),
      isSealedBid: false,
      status: RfqStatus.AWARDED,
      items: [
        {
          productId: wrapProd?.id || null,
          itemName: 'Heavy-Duty 23u LLDPE Pallet Stretch Film',
          skuOrPartNo: 'PKG-WRP-120',
          specifications: '500mm width x 300m, 260% pre-stretch cling film',
          quantity: 320,
          unitOfMeasure: 'roll',
          targetUnitPrice: 7.5,
          sortOrder: 0,
        },
      ],
    },
  ];

  const rfqMap = new Map<string, { id: string; lineItems: Array<{ id: string; skuOrPartNo: string | null; quantity: number }> }>();
  for (const t of savoyTenders) {
    let rfq = await client.rfq.findUnique({
      where: { rfqNumber: t.rfqNumber },
      include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!rfq) {
      rfq = await client.rfq.create({
        data: {
          rfqNumber: t.rfqNumber,
          slug: t.slug,
          buyerOrgId: t.buyerOrgId,
          createdByUserId: t.createdByUserId,
          title: t.title,
          notes: t.notes,
          categoryId: t.categoryId,
          visibility: t.visibility,
          deliveryCity: t.deliveryCity,
          deliveryAddress: t.deliveryAddress,
          incoterms: t.incoterms,
          bidDeadline: t.bidDeadline,
          deliveryDeadline: t.deliveryDeadline,
          isSealedBid: t.isSealedBid,
          preferredPaymentTerms: '30% Advance / 40% On Dispatch / 30% Upon GRN',
          status: t.status,
          lineItems: { create: t.items },
        },
        include: { lineItems: { orderBy: { sortOrder: 'asc' } } },
      });
    }
    rfqMap.set(t.rfqNumber, {
      id: rfq.id,
      lineItems: rfq.lineItems.map((li) => ({ id: li.id, skuOrPartNo: li.skuOrPartNo, quantity: li.quantity })),
    });
  }

  // Re-fetch RFQ-2026-4001 & RFQ-2026-4002 to add Clarifications
  const rfq4001 = await client.rfq.findUnique({ where: { rfqNumber: 'RFQ-2026-4001' }, include: { lineItems: true } });
  const rfq4003 = rfqMap.get('RFQ-2026-4003')!;
  const rfq4004 = rfqMap.get('RFQ-2026-4004')!;

  if ((await client.rfqClarification.count({ where: { rfqId: rfq4003.id } })) === 0) {
    await client.rfqClarification.createMany({
      data: [
        {
          rfqId: rfq4003.id,
          supplierOrgId: bengalOrgId,
          askedByUserId: demoSupplier.id,
          question: 'Should the 2-color buyer artwork plate on the 450x350x300mm cartons be quoted amortized or included in the unit price?',
          answer: 'Include stereographic plate tooling within the carton unit quote across 3,000 pcs; Pantone ink code is Black C + Cobalt 286C.',
          answeredByUserId: demoBuyer.id,
          answeredAt: daysFromNow(-2),
          isPublic: true,
        },
        {
          rfqId: rfq4003.id,
          supplierOrgId: twillOrgId,
          askedByUserId: twillOwner.id,
          question: 'Do woven neck labels require center-fold finish or straight-cut heat seal borders?',
          answer: 'Center-fold end-tab finish is preferred for neckline comfort. OEKO-TEX Class I copy must accompany the pre-production strike-off.',
          answeredByUserId: demoBuyer.id,
          answeredAt: daysFromNow(-1),
          isPublic: true,
        },
      ],
    });
  }

  if (rfq4001 && (await client.rfqClarification.count({ where: { rfqId: rfq4001.id } })) === 0) {
    await client.rfqClarification.create({
      data: {
        rfqId: rfq4001.id,
        supplierOrgId: bengalOrgId,
        askedByUserId: demoSupplier.id,
        question: 'Can split-lot dispatch of 1,250 cartons in Week 1 and 1,250 in Week 2 be accommodated under Savar EPZ dock scheduling?',
        answer: 'Confirmed. Split lot dispatch of 50% + 50% within a 7-day window is approved under EXW terms.',
        answeredByUserId: demoBuyer.id,
        answeredAt: daysFromNow(-1),
        isPublic: true,
      },
    });
  }

  if ((await client.rfqClarification.count({ where: { rfqId: rfq4004.id } })) === 0) {
    await client.rfqClarification.create({
      data: {
        rfqId: rfq4004.id,
        supplierOrgId: apexOrgId,
        askedByUserId: apexOwner.id,
        question: 'Is weekend freight elevator access available at Gulshan-1 HQ for acoustic desk pod assembly?',
        answer: 'Yes, Saturday 09:00–18:00 service lift access is reserved upon PO issuance.',
        answeredByUserId: demoBuyer.id,
        answeredAt: new Date(),
        isPublic: true,
      },
    });
  }

  // 7. Seed 3 Competing Vendor Quotes on RFQ-2026-4003 (Comparison Matrix!) + 1 Accepted Quote on RFQ-2026-4006
  async function upsertQuoteForRfq(params: {
    proformaNumber: string;
    rfqId: string;
    supplierOrgId: string;
    submittedByUserId: string;
    status: QuoteStatus;
    shippingCost: number;
    vatPercent: number;
    leadTimeDays: number;
    notes: string;
    linePricing: Array<{ rfqLineItemId: string; unitPrice: number; moq: number; qty: number; note: string }>;
  }) {
    const existing = await client.quote.findUnique({ where: { proformaNumber: params.proformaNumber } });
    if (existing) return existing;
    const subtotal = params.linePricing.reduce((acc, l) => acc + l.unitPrice * l.qty, 0);
    const vatAmount = Math.round(subtotal * (params.vatPercent / 100) * 100) / 100;
    const totalAmount = Math.round((subtotal + vatAmount + params.shippingCost) * 100) / 100;

    return client.quote.create({
      data: {
        proformaNumber: params.proformaNumber,
        rfqId: params.rfqId,
        supplierOrgId: params.supplierOrgId,
        submittedByUserId: params.submittedByUserId,
        status: params.status,
        shippingCost: params.shippingCost,
        vatPercent: params.vatPercent,
        vatAmount,
        subtotal,
        totalAmount,
        leadTimeDays: params.leadTimeDays,
        validUntil: daysFromNow(21),
        notes: params.notes,
        lineItems: {
          create: params.linePricing.map((l) => ({
            rfqLineItemId: l.rfqLineItemId,
            unitPrice: l.unitPrice,
            moq: l.moq,
            lineTotal: Math.round(l.unitPrice * l.qty * 100) / 100,
            notes: l.note,
          })),
        },
      },
    });
  }

  const [liCarton, liMailer, liLabel] = rfq4003.lineItems;

  await upsertQuoteForRfq({
    proformaNumber: 'QT-2026-9001',
    rfqId: rfq4003.id,
    supplierOrgId: bengalOrgId,
    submittedByUserId: demoSupplier.id,
    status: QuoteStatus.SHORTLISTED,
    shippingCost: 145,
    vatPercent: 7.5,
    leadTimeDays: 7,
    notes: 'Lowest landed USD cost on cartons & mailers directly from floor; sub-contracted OEKO-TEX woven labels matched to Pantone.',
    linePricing: [
      { rfqLineItemId: liCarton.id, unitPrice: 0.56, moq: 500, qty: liCarton.quantity, note: '350 GSM FSC Virgin Kraft, tooling waived' },
      { rfqLineItemId: liMailer.id, unitPrice: 0.22, moq: 1000, qty: liMailer.quantity, note: '70u bio-LDPE matte chalk pouch' },
      { rfqLineItemId: liLabel.id, unitPrice: 0.04, moq: 5000, qty: liLabel.quantity, note: '100D center-fold damask label' },
    ],
  });

  await upsertQuoteForRfq({
    proformaNumber: 'QT-2026-9002',
    rfqId: rfq4003.id,
    supplierOrgId: twillOrgId,
    submittedByUserId: twillOwner.id,
    status: QuoteStatus.PENDING,
    shippingCost: 185,
    vatPercent: 7.5,
    leadTimeDays: 9,
    notes: 'Direct ultrasonic loom capacity for labels plus partner packaging dispatch.',
    linePricing: [
      { rfqLineItemId: liCarton.id, unitPrice: 0.61, moq: 500, qty: liCarton.quantity, note: '350 GSM export corrugated box' },
      { rfqLineItemId: liMailer.id, unitPrice: 0.25, moq: 1000, qty: liMailer.quantity, note: 'Standard bio-mailer pack' },
      { rfqLineItemId: liLabel.id, unitPrice: 0.035, moq: 5000, qty: liLabel.quantity, note: 'Lowest unit label pricing — OEKO-TEX Class I' },
    ],
  });

  await upsertQuoteForRfq({
    proformaNumber: 'QT-2026-9003',
    rfqId: rfq4003.id,
    supplierOrgId: ctgPolyOrgId,
    submittedByUserId: ctgPolyOwner.id,
    status: QuoteStatus.PENDING,
    shippingCost: 220,
    vatPercent: 5.0,
    leadTimeDays: 11,
    notes: 'Port polymer extrusion & carton conversion bundle.',
    linePricing: [
      { rfqLineItemId: liCarton.id, unitPrice: 0.59, moq: 1000, qty: liCarton.quantity, note: '5-ply BC flute carton' },
      { rfqLineItemId: liMailer.id, unitPrice: 0.21, moq: 2000, qty: liMailer.quantity, note: 'Lowest mailer polymer unit price' },
      { rfqLineItemId: liLabel.id, unitPrice: 0.048, moq: 5000, qty: liLabel.quantity, note: 'Satin-edge woven trim' },
    ],
  });

  const rfq4006 = rfqMap.get('RFQ-2026-4006')!;
  const awardedQuote = await upsertQuoteForRfq({
    proformaNumber: 'QT-2026-9004',
    rfqId: rfq4006.id,
    supplierOrgId: bengalOrgId,
    submittedByUserId: demoSupplier.id,
    status: QuoteStatus.ACCEPTED,
    shippingCost: 120,
    vatPercent: 5.0,
    leadTimeDays: 5,
    notes: 'Awarded Q1 pallet wrap annual USD rate.',
    linePricing: [
      {
        rfqLineItemId: rfq4006.lineItems[0].id,
        unitPrice: 7.4,
        moq: 120,
        qty: rfq4006.lineItems[0].quantity,
        note: '23u virgin cast LLDPE cling film',
      },
    ],
  });

  // 8. Seed 6 Purchase Orders Spanning Complete Lifecycle
  async function createPoIfMissing(params: {
    poNumber: string;
    buyerOrgId: string;
    supplierOrgId: string;
    createdByUserId: string;
    approvedByUserId?: string | null;
    productId?: string | null;
    quoteId?: string | null;
    rfqId?: string | null;
    status: OrderStatus;
    paymentMethod: OrderPaymentMethod;
    incoterms: Incoterms;
    deliveryCity: string;
    deliveryAddress: string;
    itemName: string;
    skuOrPartNo: string;
    qty: number;
    unitOfMeasure: string;
    unitPrice: number;
    shippingCost: number;
    vatPercent: number;
    milestoneStates: [MilestoneStatus, MilestoneStatus, MilestoneStatus];
  }) {
    const existing = await client.purchaseOrder.findUnique({ where: { poNumber: params.poNumber } });
    if (existing) return existing;

    const subtotal = Math.round(params.qty * params.unitPrice * 100) / 100;
    const vatAmount = Math.round(subtotal * (params.vatPercent / 100) * 100) / 100;
    const escrowAmount = Math.round((subtotal + vatAmount + params.shippingCost) * 100) / 100;
    const platformFee = Math.round(subtotal * 0.035 * 100) / 100;

    const m1 = Math.round(escrowAmount * 0.3 * 100) / 100;
    const m2 = Math.round(escrowAmount * 0.4 * 100) / 100;
    const m3 = Math.round((escrowAmount - m1 - m2) * 100) / 100;

    let releasedAmount = 0;
    if (params.milestoneStates[0] === MilestoneStatus.RELEASED) releasedAmount += m1;
    if (params.milestoneStates[1] === MilestoneStatus.RELEASED) releasedAmount += m2;
    if (params.milestoneStates[2] === MilestoneStatus.RELEASED) releasedAmount += m3;

    return client.purchaseOrder.create({
      data: {
        poNumber: params.poNumber,
        buyerOrgId: params.buyerOrgId,
        supplierOrgId: params.supplierOrgId,
        createdByUserId: params.createdByUserId,
        approvedByUserId: params.approvedByUserId ?? null,
        productId: params.productId ?? null,
        quoteId: params.quoteId ?? null,
        rfqId: params.rfqId ?? null,
        subtotal,
        vatAmount,
        shippingCost: params.shippingCost,
        platformFee,
        escrowAmount,
        releasedAmount,
        paymentMethod: params.paymentMethod,
        status: params.status,
        incoterms: params.incoterms,
        deliveryCity: params.deliveryCity,
        deliveryAddress: params.deliveryAddress,
        lineItems: {
          create: [
            {
              productId: params.productId ?? null,
              itemName: params.itemName,
              skuOrPartNo: params.skuOrPartNo,
              quantity: params.qty,
              unitOfMeasure: params.unitOfMeasure,
              unitPrice: params.unitPrice,
              taxPercent: params.vatPercent,
              lineTotal: subtotal,
            },
          ],
        },
        milestones: {
          create: [
            {
              sequence: 1,
              title: 'Advance Mobilization (30%)',
              percentage: 30,
              amount: m1,
              triggerType: MilestoneTrigger.ADVANCE,
              status: params.milestoneStates[0],
              releasedAt: params.milestoneStates[0] === MilestoneStatus.RELEASED ? daysFromNow(-6) : null,
            },
            {
              sequence: 2,
              title: 'Factory Dispatch & Waybill (40%)',
              percentage: 40,
              amount: m2,
              triggerType: MilestoneTrigger.ON_DISPATCH,
              status: params.milestoneStates[1],
              releasedAt: params.milestoneStates[1] === MilestoneStatus.RELEASED ? daysFromNow(-3) : null,
            },
            {
              sequence: 3,
              title: 'Final GRN Quality Acceptance (30%)',
              percentage: 30,
              amount: m3,
              triggerType: MilestoneTrigger.ON_GRN,
              status: params.milestoneStates[2],
              releasedAt: params.milestoneStates[2] === MilestoneStatus.RELEASED ? daysFromNow(-1) : null,
            },
          ],
        },
      },
    });
  }

  // PO-1: Pending Finance Approval (visible in /buyer/approvals for Savoy buyer)
  await createPoIfMissing({
    poNumber: 'PO-2026-5001',
    buyerOrgId: savoyOrgId,
    supplierOrgId: twillOrgId,
    createdByUserId: demoBuyer.id,
    productId: twillProd?.id,
    status: OrderStatus.PENDING_INTERNAL_APPROVAL,
    paymentMethod: OrderPaymentMethod.BANK_EFT_PROOF,
    incoterms: Incoterms.FOB,
    deliveryCity: 'Chicago, IL',
    deliveryAddress: '1420 W Fulton Market Receiving Bay B, Chicago, IL',
    itemName: 'Combed Ring-Spun Organic Cotton Twill (280 GSM)',
    skuOrPartNo: 'TXT-TWL-300',
    qty: 1200,
    unitOfMeasure: 'yd',
    unitPrice: 3.85,
    shippingCost: 190,
    vatPercent: 7.5,
    milestoneStates: [MilestoneStatus.LOCKED, MilestoneStatus.LOCKED, MilestoneStatus.LOCKED],
  });

  // PO-2: Awaiting Funding with PENDING Wire Proof (visible in Admin /orders/deposit-proofs & Buyer /orders)
  const po5002 = await createPoIfMissing({
    poNumber: 'PO-2026-5002',
    buyerOrgId: savoyOrgId,
    supplierOrgId: deltaOrgId,
    createdByUserId: demoBuyer.id,
    approvedByUserId: demoBuyer.id,
    productId: boltProd?.id,
    status: OrderStatus.AWAITING_FUNDING,
    paymentMethod: OrderPaymentMethod.BANK_EFT_PROOF,
    incoterms: Incoterms.EXW,
    deliveryCity: 'Detroit, MI',
    deliveryAddress: 'Savoy Assembly & Engineering Stores, Detroit, MI',
    itemName: 'Anodized Alloy & SS316 Precision Hex Fasteners',
    skuOrPartNo: 'HRD-316-2K',
    qty: 12000,
    unitOfMeasure: 'pc',
    unitPrice: 0.18,
    shippingCost: 110,
    vatPercent: 7.5,
    milestoneStates: [MilestoneStatus.LOCKED, MilestoneStatus.LOCKED, MilestoneStatus.LOCKED],
  });

  if ((await client.escrowDepositProof.count({ where: { poId: po5002.id } })) === 0) {
    await client.escrowDepositProof.create({
      data: {
        poId: po5002.id,
        submittedByUserId: demoBuyer.id,
        bankName: 'Citibank N.A. (ACH / FedWire)',
        transactionRef: 'WIRE-CITI-2026-884920',
        transferDate: daysFromNow(-1),
        amount: po5002.escrowAmount,
        slipUrl: 'http://localhost:3000/images/studio/warehouse-inspection.jpg',
        status: DepositProofStatus.PENDING,
      },
    });
  }

  // PO-3: In Production
  const po5003 = await createPoIfMissing({
    poNumber: 'PO-2026-5003',
    buyerOrgId: savoyOrgId,
    supplierOrgId: bengalOrgId,
    createdByUserId: demoBuyer.id,
    approvedByUserId: demoBuyer.id,
    productId: kraftProd?.id,
    status: OrderStatus.IN_PRODUCTION,
    paymentMethod: OrderPaymentMethod.BANK_EFT_PROOF,
    incoterms: Incoterms.EXW,
    deliveryCity: 'Savannah, GA',
    deliveryAddress: 'Savoy Export Consolidation Bay 4, Savannah, GA',
    itemName: 'Double-Wall Kraft Shipping Cartons (350 GSM)',
    skuOrPartNo: 'MRD-PKG-104',
    qty: 6000,
    unitOfMeasure: 'pc',
    unitPrice: 0.52,
    shippingCost: 240,
    vatPercent: 7.5,
    milestoneStates: [MilestoneStatus.RELEASED, MilestoneStatus.LOCKED, MilestoneStatus.LOCKED],
  });

  if ((await client.escrowDepositProof.count({ where: { poId: po5003.id } })) === 0) {
    await client.escrowDepositProof.create({
      data: {
        poId: po5003.id,
        submittedByUserId: demoBuyer.id,
        bankName: 'Citibank N.A.',
        transactionRef: 'ACH-CITI-2026-771204',
        transferDate: daysFromNow(-5),
        amount: po5003.escrowAmount,
        slipUrl: 'http://localhost:3000/images/studio/packaging-pallets.jpg',
        status: DepositProofStatus.VERIFIED,
        verifiedByAdminId: superAdmin.id,
      },
    });
  }

  // PO-4: Dispatched (With Shipment + Waybill, Buyer ready to log GRN Inspection)
  const po5004 = await createPoIfMissing({
    poNumber: 'PO-2026-5004',
    buyerOrgId: savoyOrgId,
    supplierOrgId: bengalOrgId,
    createdByUserId: demoBuyer.id,
    approvedByUserId: demoBuyer.id,
    productId: mailerProd?.id,
    status: OrderStatus.DISPATCHED,
    paymentMethod: OrderPaymentMethod.STRIPE,
    incoterms: Incoterms.EXW,
    deliveryCity: 'Chicago, IL',
    deliveryAddress: '1420 W Fulton Market Receiving Dock, Chicago, IL',
    itemName: 'Matte Bio-Poly Export Mailers (70 Micron)',
    skuOrPartNo: 'PKG-PLY-1K',
    qty: 10000,
    unitOfMeasure: 'pc',
    unitPrice: 0.19,
    shippingCost: 130,
    vatPercent: 5.0,
    milestoneStates: [MilestoneStatus.RELEASED, MilestoneStatus.RELEASED, MilestoneStatus.LOCKED],
  });

  if ((await client.shipment.count({ where: { poId: po5004.id } })) === 0) {
    await client.shipment.create({
      data: {
        poId: po5004.id,
        carrierName: 'Sundarban Corporate Freight',
        trackingNumber: 'SEF-BD-2026-88412',
        vehicleOrWaybill: 'DHAKA METRO TA-14-9204',
        challanUrl: 'http://localhost:3000/images/studio/packaging-pallets.jpg',
        dispatchedAt: daysFromNow(-2),
        estimatedArrival: daysFromNow(1),
        packagePhotos: ['/images/studio/poly-mailers.jpg', '/images/studio/packaging-pallets.jpg'],
      },
    });
  }

  // PO-5: Completed Awarded PO (With Verified EFT, Shipment, GRN ACCEPTED, Invoice, Vendor Scorecard Review)
  const po5005 = await createPoIfMissing({
    poNumber: 'PO-2026-5005',
    buyerOrgId: darazOrgId,
    supplierOrgId: bengalOrgId,
    createdByUserId: demoBuyer.id,
    approvedByUserId: demoBuyer.id,
    productId: wrapProd?.id,
    quoteId: awardedQuote.id,
    rfqId: rfq4006.id,
    status: OrderStatus.COMPLETED,
    paymentMethod: OrderPaymentMethod.BANK_EFT_PROOF,
    incoterms: Incoterms.EXW,
    deliveryCity: 'Detroit, MI',
    deliveryAddress: 'Ashland Logistics Fulfillment Campus, Detroit, MI',
    itemName: 'Heavy-Duty 23u LLDPE Pallet Stretch Film',
    skuOrPartNo: 'PKG-WRP-120',
    qty: 320,
    unitOfMeasure: 'roll',
    unitPrice: 7.4,
    shippingCost: 120,
    vatPercent: 5.0,
    milestoneStates: [MilestoneStatus.RELEASED, MilestoneStatus.RELEASED, MilestoneStatus.RELEASED],
  });

  if ((await client.shipment.count({ where: { poId: po5005.id } })) === 0) {
    await client.escrowDepositProof.create({
      data: {
        poId: po5005.id,
        submittedByUserId: demoBuyer.id,
        bankName: 'Citibank N.A.',
        transactionRef: 'WIRE-CITI-2026-662019',
        transferDate: daysFromNow(-12),
        amount: po5005.escrowAmount,
        slipUrl: 'http://localhost:3000/images/studio/kraft-cartons.jpg',
        status: DepositProofStatus.VERIFIED,
        verifiedByAdminId: superAdmin.id,
      },
    });

    const sh5 = await client.shipment.create({
      data: {
        poId: po5005.id,
        carrierName: 'Meridian Freight Linehaul',
        trackingNumber: 'MFL-USD-2026-44102',
        vehicleOrWaybill: 'BOL-DETROIT-4091',
        challanUrl: 'http://localhost:3000/images/studio/packaging-pallets.jpg',
        dispatchedAt: daysFromNow(-7),
        estimatedArrival: daysFromNow(-6),
        packagePhotos: ['/images/studio/packaging-pallets.jpg'],
      },
    });

    await client.goodsReceiptNote.create({
      data: {
        poId: po5005.id,
        shipmentId: sh5.id,
        inspectedByUserId: demoBuyer.id,
        acceptedQty: 320,
        rejectedQty: 0,
        notes: 'All 320 LLDPE stretch rolls passed micron thickness and core ID inspection (AQL 2.5 zero defect).',
        inspectionPhotos: ['/images/studio/warehouse-inspection.jpg'],
        decision: GrnDecision.ACCEPTED,
      },
    });

    await client.invoice.create({
      data: {
        poId: po5005.id,
        invoiceNumber: 'INV-2026-5005',
        buyerBinVat: '94-7291837',
        supplierBinVat: '88-3819204',
        subtotal: po5005.subtotal,
        vatAmount: po5005.vatAmount,
        totalAmount: po5005.escrowAmount,
      },
    });

    await client.review.create({
      data: {
        purchaseOrderId: po5005.id,
        supplierOrgId: bengalOrgId,
        reviewerId: demoBuyer.id,
        revieweeId: demoSupplier.id,
        rating: 5,
        qualityRating: 5,
        deliveryRating: 5,
        communicationRating: 5,
        documentationRating: 5,
        feedback: 'Flawless micron consistency, early dispatch before receiving cut-off, and clean Commercial Invoice documentation.',
        status: ReviewStatus.PUBLISHED,
      },
    });
  }

  // PO-6: Disputed PO (visible in Admin Arbitration /disputes Order Disputes tab!)
  const po5006 = await createPoIfMissing({
    poNumber: 'PO-2026-5006',
    buyerOrgId: chaldalOrgId,
    supplierOrgId: apexOrgId,
    createdByUserId: demoBuyer.id,
    approvedByUserId: demoBuyer.id,
    productId: deskProd?.id,
    status: OrderStatus.DISPUTED,
    paymentMethod: OrderPaymentMethod.STRIPE,
    incoterms: Incoterms.DDP,
    deliveryCity: 'Austin, TX',
    deliveryAddress: 'Corporate Procurement Hub, Suite 300, Austin, TX',
    itemName: 'Architectural Oak & Steel Acoustic Workstation',
    skuOrPartNo: 'OFC-OAK-020',
    qty: 12,
    unitOfMeasure: 'unit',
    unitPrice: 265,
    shippingCost: 180,
    vatPercent: 7.5,
    milestoneStates: [MilestoneStatus.RELEASED, MilestoneStatus.RELEASED, MilestoneStatus.LOCKED],
  });

  if ((await client.goodsReceiptNote.count({ where: { poId: po5006.id } })) === 0) {
    const sh6 = await client.shipment.create({
      data: {
        poId: po5006.id,
        carrierName: 'Apex Fleet Logistics',
        trackingNumber: 'AFL-USA-99301',
        vehicleOrWaybill: 'BOL-AUSTIN-3092',
        dispatchedAt: daysFromNow(-4),
        estimatedArrival: daysFromNow(-3),
        packagePhotos: ['/images/studio/acoustic-workstation.jpg'],
      },
    });
    await client.goodsReceiptNote.create({
      data: {
        poId: po5006.id,
        shipmentId: sh6.id,
        inspectedByUserId: demoBuyer.id,
        acceptedQty: 9,
        rejectedQty: 3,
        notes: '3 tabletop veneer edges arrived chipped during lift unload; requesting replacement panels or 25% final milestone credit hold.',
        inspectionPhotos: ['/images/studio/warehouse-inspection.jpg'],
        decision: GrnDecision.PARTIAL,
      },
    });
  }

  // 9. Seed Corporate Withdrawals for Supplier Wallet & Admin Payouts Queue
  if ((await client.withdrawal.count({ where: { organizationId: bengalOrgId } })) === 0) {
    await client.withdrawal.createMany({
      data: [
        {
          freelancerId: demoSupplier.id,
          organizationId: bengalOrgId,
          bankAccountId: bengalBank.id,
          amount: 2450,
          method: WithdrawalMethod.ACH,
          accountNumber: bengalBank.accountNumber,
          bankReference: 'ACH-COL-2026-99104',
          status: WithdrawalStatus.APPROVED,
          createdAt: daysFromNow(-6),
        },
        {
          freelancerId: demoSupplier.id,
          organizationId: bengalOrgId,
          bankAccountId: bengalBank.id,
          amount: 1620,
          method: WithdrawalMethod.WIRE_TRANSFER,
          accountNumber: bengalBank.accountNumber,
          status: WithdrawalStatus.PENDING,
          createdAt: daysFromNow(-1),
        },
        {
          freelancerId: twillOwner.id,
          organizationId: twillOrgId,
          bankAccountId: twillBank.id,
          amount: 3250,
          method: WithdrawalMethod.ACH,
          accountNumber: twillBank.accountNumber,
          status: WithdrawalStatus.PENDING,
          createdAt: daysFromNow(-1),
        },
      ],
    });
  }

  // 10. Seed Connected Workroom / Services Contract between Demo Buyer & Demo Supplier
  const demoJobSlug = 'erp-qc-telemetry-integration-savoy';
  let demoJob = await client.job.findUnique({ where: { slug: demoJobSlug } });
  if (!demoJob) {
    demoJob = await client.job.create({
      data: {
        clientId: demoBuyer.id,
        slug: demoJobSlug,
        title: 'Custom ERP Purchase Order & AQL 2.5 GRN Webhook Bridge',
        description:
          'Integrate our internal ERP procurement ledger with automated GRN batch verification webhooks, Commercial Invoice PDF archiving, and supplier SLA alerts.',
        categoryId: (await client.category.findUnique({ where: { slug: 'logistics-qc' } }))?.id || null,
        categoryName: 'Logistics, QC & Compliance',
        subCategoryName: 'ERP & Warehouse Telemetry',
        budget: 2400,
        skills: ['ERP PO & GRN Webhook Integration', 'AQL 2.5 Final Random Inspection', 'Commercial Invoice & Packing List Prep'],
        status: JobStatus.IN_PROGRESS,
        createdAt: daysFromNow(-10),
      },
    });
  }

  const existingDemoProp = await client.proposal.findUnique({
    where: { jobId_freelancerId: { jobId: demoJob.id, freelancerId: demoSupplier.id } },
  });

  if (!existingDemoProp) {
    const acceptedProp = await client.proposal.create({
      data: {
        jobId: demoJob.id,
        freelancerId: demoSupplier.id,
        bidAmount: 2200,
        coverLetter:
          'We already integrate AQL batch inspection logs directly into our factory ERP pipeline. We can deliver signed HMAC webhooks, commercial invoice PDF generation, and telemetry within 14 days.',
        isViewed: true,
        status: ProposalStatus.ACCEPTED,
      },
    });

    await client.contract.create({
      data: {
        proposalId: acceptedProp.id,
        jobId: demoJob.id,
        clientId: demoBuyer.id,
        freelancerId: demoSupplier.id,
        escrowAmount: 2200,
        platformFee: 110,
        stripeSessionId: 'cs_test_meridian_serv_901',
        status: ContractStatus.FUNDED,
      },
    });

    const conv = await client.conversation.create({
      data: {
        jobId: demoJob.id,
        proposalId: acceptedProp.id,
        clientId: demoBuyer.id,
        freelancerId: demoSupplier.id,
        lastMessageText: 'AQL 2.5 batch webhook schema verified on staging. Ready to test GRN payload.',
        lastMessageAt: new Date(),
      },
    });

    await client.message.createMany({
      data: [
        {
          conversationId: conv.id,
          senderId: demoBuyer.id,
          content: 'Contract funded into Meridian USD Escrow via Stripe. Please confirm the Commercial Invoice webhook JSON payload format.',
          messageType: MessageType.TEXT,
          isRead: true,
          createdAt: daysFromNow(-4),
        },
        {
          conversationId: conv.id,
          senderId: demoSupplier.id,
          content: 'Shared the signed HMAC-SHA256 webhook schema along with sample batch telemetry JSON.',
          messageType: MessageType.TEXT,
          isRead: true,
          createdAt: daysFromNow(-3),
        },
        {
          conversationId: conv.id,
          senderId: demoBuyer.id,
          content: 'Looks solid! Our QA teams will run a test PO GRN sync tomorrow morning.',
          messageType: MessageType.TEXT,
          isRead: true,
          createdAt: daysFromNow(-1),
        },
        {
          conversationId: conv.id,
          senderId: demoSupplier.id,
          content: 'AQL 2.5 batch webhook schema verified on staging. Ready to test GRN payload.',
          messageType: MessageType.TEXT,
          isRead: false,
          createdAt: new Date(),
        },
      ],
    });
  }

  // 11. Seed Maker-Checker Governance Requests & Cryptographically Chained Audit Logs
  const pendingGovCount = await client.adminActionRequest.count({
    where: { status: GovernanceActionStatus.PENDING },
  });
  if (pendingGovCount < 2) {
    await client.adminActionRequest.createMany({
      data: [
        {
          actionType: 'HIGH_VALUE_PAYOUT_RELEASE',
          targetType: 'ORGANIZATION',
          targetId: twillOrgId,
          amount: 3250,
          payload: { organizationName: 'Narayanganj Fine Twill & Trim Ltd.', rail: 'ACH', routing: '053000196' },
          makerAdminId: complianceAdmin.id,
          status: GovernanceActionStatus.PENDING,
          reason: 'Exceeds auto-release threshold ($2,500 USD); dual-signature treasury clearance requested.',
        },
        {
          actionType: 'DISPUTE_ESCROW_SPLIT',
          targetType: 'PURCHASE_ORDER',
          targetId: po5006.id,
          amount: 2150,
          payload: { poNumber: 'PO-2026-5006', buyerRefundPercent: 25, supplierReleasePercent: 75 },
          makerAdminId: complianceAdmin.id,
          status: GovernanceActionStatus.PENDING,
          reason: 'GRN partial rejection on 3 chipped workstation panels; proposed 75/25 split awaiting checker approval.',
        },
      ],
    });
  }

  // Append hash-chained audit logs strictly honoring existing GENESIS / tip hash
  const existingRealisticAudit = await client.auditLog.findFirst({
    where: { action: 'B2B_CATALOG_SEED_VERIFIED' },
  });
  if (!existingRealisticAudit) {
    const latest = await client.auditLog.findFirst({
      where: { entryHash: { not: null } },
      orderBy: { createdAt: 'desc' },
      select: { entryHash: true },
    });
    let prevHash = latest?.entryHash ?? 'GENESIS';

    const logs = [
      {
        adminId: superAdmin.id,
        action: 'KYB_VERIFIED',
        targetType: 'ORGANIZATION',
        targetId: bengalOrgId,
        details: 'Verified Corporate Registration, EIN & ISO 9001:2015 compliance.',
      },
      {
        adminId: complianceAdmin.id,
        action: 'ESCROW_DEPOSIT_VERIFIED',
        targetType: 'PURCHASE_ORDER',
        targetId: po5005.id,
        details: 'Verified Citibank Wire slip WIRE-CITI-2026-662019 for PO-2026-5005.',
      },
      {
        adminId: superAdmin.id,
        action: 'B2B_CATALOG_SEED_VERIFIED',
        targetType: 'CATALOG_PRODUCT',
        targetId: kraftProd?.id || null,
        details: 'Synchronized 14 studio-photographed USD wholesale SKUs across 6 verified factory showrooms.',
      },
    ];

    for (const item of logs) {
      const entryHash = computeAuditHash(prevHash, item.adminId, item.action, item.targetType, item.targetId, item.details);
      await client.auditLog.create({
        data: {
          adminId: item.adminId,
          action: item.action,
          targetType: item.targetType,
          targetId: item.targetId,
          details: item.details,
          ipAddress: '10.10.0.1',
          prevHash,
          entryHash,
        },
      });
      prevHash = entryHash;
    }
  }

  console.log('[RealisticSeed] Complete! Demo logins, verified factories, SKUs, RFQs, quotes, POs, GRN, & admin queues populated.');
}

if (process.argv[1]?.endsWith('seed-realistic-b2b.ts')) {
  seedRealisticB2b()
    .catch((e) => {
      console.error('[RealisticSeed] Error:', e);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
