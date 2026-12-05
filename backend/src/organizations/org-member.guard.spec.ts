import { ForbiddenException } from '@nestjs/common';
import { ExecutionContext } from '@nestjs/common';
import { KybStatus, OrgRole, OrgType } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { KybVerifiedGuard } from './guards/kyb-verified.guard.js';
import { OrgMemberGuard } from './guards/org-member.guard.js';

function makeContext(request: any): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as unknown as ExecutionContext;
}

describe('OrgMemberGuard & KybVerifiedGuard', () => {
  let guard: OrgMemberGuard;
  let kybGuard: KybVerifiedGuard;
  let prismaMock: any;
  let reflectorMock: any;

  beforeEach(() => {
    prismaMock = {
      user: { findUnique: vi.fn() },
      organizationMember: { findUnique: vi.fn(), findFirst: vi.fn() },
    };
    reflectorMock = { getAllAndOverride: vi.fn().mockReturnValue(undefined) };
    guard = new OrgMemberGuard(prismaMock, reflectorMock);
    kybGuard = new KybVerifiedGuard();
  });

  it('rejects requests when user is not an active member of x-organization-id', async () => {
    prismaMock.organizationMember.findUnique.mockResolvedValueOnce(null);
    const req = { user: { id: 'u1', userType: 'USER' }, headers: { 'x-organization-id': 'org-other' } };

    await expect(guard.canActivate(makeContext(req))).rejects.toThrow(ForbiddenException);
  });

  it('attaches orgContext and checks @OrgRoles metadata cleanly', async () => {
    prismaMock.organizationMember.findUnique.mockResolvedValueOnce({
      organizationId: 'org-1',
      orgRole: OrgRole.PROCUREMENT_OFFICER,
      approvalLimit: 150000,
      isActive: true,
      organization: { type: OrgType.BUYER, kybStatus: KybStatus.VERIFIED },
    });
    reflectorMock.getAllAndOverride.mockReturnValueOnce([OrgRole.ORG_OWNER]);

    const req: any = { user: { id: 'u1', userType: 'USER' }, headers: { 'x-organization-id': 'org-1' } };
    await expect(guard.canActivate(makeContext(req))).rejects.toThrow(ForbiddenException);
    expect(req.orgContext).toBeUndefined();

    reflectorMock.getAllAndOverride.mockReturnValueOnce([OrgRole.PROCUREMENT_OFFICER]);
    prismaMock.organizationMember.findUnique.mockResolvedValueOnce({
      organizationId: 'org-1',
      orgRole: OrgRole.PROCUREMENT_OFFICER,
      approvalLimit: 150000,
      isActive: true,
      organization: { type: OrgType.BUYER, kybStatus: KybStatus.VERIFIED },
    });
    expect(await guard.canActivate(makeContext(req))).toBe(true);
    expect(req.orgContext.organizationId).toBe('org-1');
  });

  it('enforces KybVerifiedGuard strictly on verified status', () => {
    expect(() =>
      kybGuard.canActivate(makeContext({ orgContext: { kybStatus: KybStatus.PENDING_REVIEW } })),
    ).toThrow(ForbiddenException);
    expect(
      kybGuard.canActivate(makeContext({ orgContext: { kybStatus: KybStatus.VERIFIED } })),
    ).toBe(true);
  });
});
