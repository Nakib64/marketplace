import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { OrgRole, OrgType } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BankAccountsSubService } from './services/bank-accounts-sub.service.js';
import { OrgMembershipSubService } from './services/org-membership-sub.service.js';
import { OrganizationsService } from './services/organizations.service.js';
import { SuppliersQuerySubService } from './services/suppliers-query-sub.service.js';

describe('OrganizationsModule Services', () => {
  let service: OrganizationsService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      user: { findUnique: vi.fn(), update: vi.fn() },
      organization: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        count: vi.fn(),
      },
      organizationMember: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        upsert: vi.fn(),
        update: vi.fn(),
        count: vi.fn(),
      },
      bankAccount: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
      },
      runWithRlsContext: vi.fn(async (_ctx, fn) => fn(prismaMock)),
    };

    const membershipSub = new OrgMembershipSubService(prismaMock);
    const bankSub = new BankAccountsSubService(prismaMock);
    const querySub = new SuppliersQuerySubService(prismaMock);
    service = new OrganizationsService(prismaMock, membershipSub, bankSub, querySub);
  });

  it('creates organization with unique slug, owner membership, and active org link', async () => {
    prismaMock.organization.findUnique.mockResolvedValueOnce(null);
    prismaMock.organization.create.mockResolvedValueOnce({
      id: 'org-1',
      slug: 'padma-textiles',
      legalName: 'Padma Textiles PLC',
    });

    const org = await service.createOrganization('user-1', {
      type: OrgType.SUPPLIER,
      legalName: 'Padma Textiles PLC',
      tradeName: 'Padma Textiles',
    });

    expect(org.id).toBe('org-1');
    expect(prismaMock.organizationMember.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        organizationId: 'org-1',
        userId: 'user-1',
        orgRole: OrgRole.ORG_OWNER,
      }),
    });
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { activeOrganizationId: 'org-1' },
    });
  });

  it('prevents inviting an unregistered email or duplicate active member', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.inviteMember('org-1', { email: 'missing@corp.com', orgRole: OrgRole.FINANCE_APPROVER }),
    ).rejects.toThrow(NotFoundException);

    prismaMock.user.findUnique.mockResolvedValueOnce({ id: 'u-2', email: 'buyer@corp.com' });
    prismaMock.organizationMember.findUnique.mockResolvedValueOnce({ id: 'm-2', isActive: true });
    await expect(
      service.inviteMember('org-1', { email: 'buyer@corp.com', orgRole: OrgRole.PROCUREMENT_OFFICER }),
    ).rejects.toThrow(ConflictException);
  });

  it('blocks demoting or deactivating the last active ORG_OWNER', async () => {
    prismaMock.organizationMember.findFirst.mockResolvedValueOnce({
      id: 'm-owner',
      organizationId: 'org-1',
      orgRole: OrgRole.ORG_OWNER,
      isActive: true,
    });
    prismaMock.organizationMember.count.mockResolvedValueOnce(1);

    await expect(
      service.updateMember('org-1', 'm-owner', { orgRole: OrgRole.FINANCE_APPROVER }),
    ).rejects.toThrow(BadRequestException);
  });

  it('auto-sets first bank account as default and verifies title alignment', async () => {
    prismaMock.organization.findUnique.mockResolvedValueOnce({
      legalName: 'Bengal Corrugation Ltd',
      tradeName: 'Bengal Corrugation',
    });
    prismaMock.bankAccount.count.mockResolvedValueOnce(0);
    prismaMock.bankAccount.create.mockResolvedValueOnce({
      id: 'ba-1',
      accountTitle: 'Bengal Corrugation Ltd',
      isDefault: true,
    });

    const created = await service.addBankAccount('user-1', 'org-1', {
      bankName: 'BRAC Bank',
      branchName: 'Gulshan',
      accountTitle: 'Bengal Corrugation Ltd',
      accountNumber: '150120499182001',
      routingNumber: '060261726',
    });

    expect(created.isDefault).toBe(true);
    expect(created.titleAlignmentVerified).toBe(true);
    expect(prismaMock.bankAccount.updateMany).toHaveBeenCalled();
  });
});
