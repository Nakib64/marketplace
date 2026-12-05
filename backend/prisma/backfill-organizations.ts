import 'dotenv/config';
import { OrgRole, OrgType, PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/marketplace_db?schema=public';
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

function toSlugBase(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'organization';
}

async function generateUniqueSlug(base: string): Promise<string> {
  let candidate = toSlugBase(base);
  let suffix = 1;
  while (await prisma.organization.findUnique({ where: { slug: candidate } })) {
    candidate = `${toSlugBase(base)}-${suffix++}`;
  }
  return candidate;
}

async function main() {
  const users = await prisma.user.findMany({
    where: {
      role: { in: [Role.CLIENT, Role.FREELANCER] },
      organizationMemberships: { none: {} },
    },
    include: { clientProfile: true, freelancerProfile: true },
  });

  console.log(`[Backfill] Found ${users.length} users without organization memberships.`);

  for (const user of users) {
    const isBuyer = user.role === Role.CLIENT;
    const defaultName = isBuyer
      ? user.clientProfile?.companyName || user.email.split('@')[0]
      : user.freelancerProfile?.title || user.email.split('@')[0];

    const slug = await generateUniqueSlug(defaultName);

    await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          slug,
          type: isBuyer ? OrgType.BUYER : OrgType.SUPPLIER,
          legalName: defaultName,
          tradeName: defaultName,
          city: user.freelancerProfile?.city || null,
          country: user.freelancerProfile?.country || 'Bangladesh',
          factoryAddress: user.freelancerProfile?.address || null,
          walletBalance: user.walletBalance,
          rating: isBuyer
            ? user.clientProfile?.rating || 0
            : user.freelancerProfile?.rating || 0,
        },
      });

      await tx.organizationMember.create({
        data: {
          organizationId: org.id,
          userId: user.id,
          orgRole: OrgRole.ORG_OWNER,
          isActive: true,
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { activeOrganizationId: org.id },
      });
    });

    console.log(`[Backfill] Created organization "${defaultName}" (${slug}) for ${user.email}`);
  }
}

main()
  .catch((err) => {
    console.error('[Backfill] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
