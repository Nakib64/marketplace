import { KybStatus, OrgRole, OrgType } from '@prisma/client';

export interface OrgContext {
  organizationId: string;
  orgRole: OrgRole;
  orgType: OrgType;
  kybStatus: KybStatus;
  approvalLimit: string | null;
}

export interface RequestWithOrg {
  user?: {
    id: string;
    email: string;
    role: string;
    userType?: 'USER' | 'ADMIN';
  };
  headers: Record<string, string | string[] | undefined>;
  orgContext?: OrgContext;
}
