import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrgRole, OrgType } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateOrganizationDto } from '../dto/create-organization.dto.js';
import { InviteMemberDto, UpdateMemberDto } from '../dto/member.dto.js';
import { generateUniqueOrgSlug } from './org-slug.util.js';

@Injectable()
export class OrgMembershipSubService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrganization(userId: string, dto: CreateOrganizationDto) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const slug = await generateUniqueOrgSlug(tx, dto.tradeName || dto.legalName);
      const org = await tx.organization.create({
        data: {
          slug,
          type: dto.type ?? OrgType.BOTH,
          legalName: dto.legalName.trim(),
          tradeName: dto.tradeName?.trim() || dto.legalName.trim(),
          tradeLicenseNo: dto.tradeLicenseNo?.trim(),
          tinNumber: dto.tinNumber?.trim(),
          binVatNumber: dto.binVatNumber?.trim(),
          city: dto.city?.trim(),
          country: dto.country?.trim() || 'Bangladesh',
          factoryAddress: dto.factoryAddress?.trim(),
          annualCapacity: dto.annualCapacity?.trim(),
          logoUrl: dto.logoUrl,
          bannerUrl: dto.bannerUrl,
        },
      });
      await tx.organizationMember.create({
        data: { organizationId: org.id, userId, orgRole: OrgRole.ORG_OWNER, isActive: true },
      });
      await tx.user.update({ where: { id: userId }, data: { activeOrganizationId: org.id } });
      return org;
    });
  }

  async switchActiveOrganization(userId: string, organizationId: string) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const member = await tx.organizationMember.findUnique({
        where: { organizationId_userId: { organizationId, userId } },
        include: { organization: true },
      });
      if (!member || !member.isActive) {
        throw new NotFoundException('Active membership in target organization not found.');
      }
      await tx.user.update({ where: { id: userId }, data: { activeOrganizationId: organizationId } });
      return { activeOrganizationId: organizationId, organization: member.organization };
    });
  }

  async listMembers(organizationId: string) {
    return this.prisma.organizationMember.findMany({
      where: { organizationId },
      include: { user: { select: { id: true, email: true, role: true, isEmailVerified: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async inviteMember(organizationId: string, dto: InviteMemberDto) {
    const targetUser = await this.prisma.user.findUnique({
      where: { email: dto.email.trim().toLowerCase() },
      select: { id: true, email: true },
    });
    if (!targetUser) throw new NotFoundException('No registered user found with that email address.');

    const existing = await this.prisma.organizationMember.findUnique({
      where: { organizationId_userId: { organizationId, userId: targetUser.id } },
    });
    if (existing?.isActive) {
      throw new ConflictException('User is already an active member of this organization.');
    }
    return this.prisma.organizationMember.upsert({
      where: { organizationId_userId: { organizationId, userId: targetUser.id } },
      update: { orgRole: dto.orgRole, approvalLimit: dto.approvalLimit ?? null, isActive: true },
      create: {
        organizationId,
        userId: targetUser.id,
        orgRole: dto.orgRole,
        approvalLimit: dto.approvalLimit ?? null,
      },
    });
  }

  async updateMember(organizationId: string, memberId: string, dto: UpdateMemberDto) {
    const member = await this.prisma.organizationMember.findFirst({ where: { id: memberId, organizationId } });
    if (!member) throw new NotFoundException('Organization member not found.');

    const demotingOwner =
      member.orgRole === OrgRole.ORG_OWNER &&
      ((dto.orgRole && dto.orgRole !== OrgRole.ORG_OWNER) || dto.isActive === false);
    if (demotingOwner) {
      const ownerCount = await this.prisma.organizationMember.count({
        where: { organizationId, orgRole: OrgRole.ORG_OWNER, isActive: true },
      });
      if (ownerCount <= 1) throw new BadRequestException('Cannot demote or deactivate the sole active owner.');
    }
    return this.prisma.organizationMember.update({
      where: { id: memberId },
      data: {
        ...(dto.orgRole !== undefined ? { orgRole: dto.orgRole } : {}),
        ...(dto.approvalLimit !== undefined ? { approvalLimit: dto.approvalLimit } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }
}
