import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import type { OrgContext } from '../interfaces/org-context.interface.js';

export const ORG_ROLES_KEY = 'org_roles';
export const OrgRoles = (...roles: OrgRole[]) => SetMetadata(ORG_ROLES_KEY, roles);

export const CurrentOrg = createParamDecorator(
  (field: keyof OrgContext | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const orgContext: OrgContext | undefined = request.orgContext;
    return field ? orgContext?.[field] : orgContext;
  },
);
