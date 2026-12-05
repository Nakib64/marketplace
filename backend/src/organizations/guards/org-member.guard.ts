import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { OrgRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ORG_ROLES_KEY } from '../decorators/org-roles.decorator.js';
import type { RequestWithOrg } from '../interfaces/org-context.interface.js';

@Injectable()
export class OrgMemberGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithOrg>();
    const userId = request.user?.id;
    if (!userId || request.user?.userType === 'ADMIN') {
      throw new ForbiddenException('Customer organization session required.');
    }

    const headerOrgId = request.headers['x-organization-id'];
    const requestedOrgId = Array.isArray(headerOrgId) ? headerOrgId[0] : headerOrgId;

    const membership = requestedOrgId
      ? await this.prisma.organizationMember.findUnique({
          where: {
            organizationId_userId: { organizationId: requestedOrgId, userId },
          },
          include: { organization: true },
        })
      : await this.findDefaultMembership(userId);

    if (!membership || !membership.isActive) {
      throw new ForbiddenException('Active membership in this organization is required.');
    }

    const requiredRoles = this.reflector.getAllAndOverride<OrgRole[]>(ORG_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (requiredRoles?.length && !requiredRoles.includes(membership.orgRole)) {
      throw new ForbiddenException(
        `Organization role must be one of: ${requiredRoles.join(', ')}.`,
      );
    }

    request.orgContext = {
      organizationId: membership.organizationId,
      orgRole: membership.orgRole,
      orgType: membership.organization.type,
      kybStatus: membership.organization.kybStatus,
      approvalLimit: membership.approvalLimit ? membership.approvalLimit.toString() : null,
    };

    return true;
  }

  private async findDefaultMembership(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { activeOrganizationId: true },
    });

    if (user?.activeOrganizationId) {
      const active = await this.prisma.organizationMember.findUnique({
        where: {
          organizationId_userId: {
            organizationId: user.activeOrganizationId,
            userId,
          },
        },
        include: { organization: true },
      });
      if (active?.isActive) return active;
    }

    return this.prisma.organizationMember.findFirst({
      where: { userId, isActive: true },
      include: { organization: true },
      orderBy: { createdAt: 'asc' },
    });
  }
}
