import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateBankAccountDto, QuerySuppliersDto } from '../dto/bank-and-query.dto.js';
import { CreateOrganizationDto } from '../dto/create-organization.dto.js';
import { InviteMemberDto, UpdateMemberDto } from '../dto/member.dto.js';
import { UpdateOrganizationDto } from '../dto/update-organization.dto.js';
import { BankAccountsSubService } from './bank-accounts-sub.service.js';
import { OrgMembershipSubService } from './org-membership-sub.service.js';
import { SuppliersQuerySubService } from './suppliers-query-sub.service.js';

@Injectable()
export class OrganizationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membershipSub: OrgMembershipSubService,
    private readonly bankAccountsSub: BankAccountsSubService,
    private readonly suppliersQuerySub: SuppliersQuerySubService,
  ) {}

  async getMyOrganizations(userId: string) {
    return this.prisma.organizationMember.findMany({
      where: { userId, isActive: true },
      include: { organization: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getOrganizationDetail(organizationId: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      include: {
        _count: { select: { members: true, kybDocuments: true, bankAccounts: true } },
      },
    });
    if (!org) throw new NotFoundException('Organization not found.');
    return org;
  }

  async updateOrganization(userId: string, organizationId: string, dto: UpdateOrganizationDto) {
    return this.prisma.runWithRlsContext({ userId }, (tx) =>
      tx.organization.update({ where: { id: organizationId }, data: dto }),
    );
  }

  createOrganization = (userId: string, dto: CreateOrganizationDto) =>
    this.membershipSub.createOrganization(userId, dto);
  switchActiveOrganization = (userId: string, organizationId: string) =>
    this.membershipSub.switchActiveOrganization(userId, organizationId);
  listMembers = (organizationId: string) => this.membershipSub.listMembers(organizationId);
  inviteMember = (organizationId: string, dto: InviteMemberDto) =>
    this.membershipSub.inviteMember(organizationId, dto);
  updateMember = (organizationId: string, memberId: string, dto: UpdateMemberDto) =>
    this.membershipSub.updateMember(organizationId, memberId, dto);
  listBankAccounts = (organizationId: string) =>
    this.bankAccountsSub.listBankAccounts(organizationId);
  addBankAccount = (userId: string, organizationId: string, dto: CreateBankAccountDto) =>
    this.bankAccountsSub.addBankAccount(userId, organizationId, dto);
  setDefaultBankAccount = (userId: string, organizationId: string, bankAccountId: string) =>
    this.bankAccountsSub.setDefaultBankAccount(userId, organizationId, bankAccountId);
  deleteBankAccount = (organizationId: string, bankAccountId: string) =>
    this.bankAccountsSub.deleteBankAccount(organizationId, bankAccountId);
  searchSuppliers = (query: QuerySuppliersDto) => this.suppliersQuerySub.searchSuppliers(query);
  getSupplierBySlug = (slug: string) => this.suppliersQuerySub.getSupplierBySlug(slug);
}
