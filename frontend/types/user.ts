export type UserRole = 'CLIENT' | 'FREELANCER';
export type AccountType = 'BUYER' | 'SUPPLIER' | 'BOTH';
export type OrgType = 'BUYER' | 'SUPPLIER' | 'BOTH';
export type OrgRole =
  | 'ORG_OWNER'
  | 'PROCUREMENT_OFFICER'
  | 'FINANCE_APPROVER'
  | 'SALES_MANAGER';
export type KybStatus = 'UNVERIFIED' | 'PENDING_REVIEW' | 'VERIFIED' | 'REJECTED';

export interface OrgMembershipSummary {
  organizationId: string;
  orgName: string;
  slug: string;
  orgType: OrgType;
  orgRole: OrgRole;
  kybStatus: KybStatus;
  approvalLimit: number | null;
}

export interface ClientProfile {
  id: string;
  userId: string;
  companyName?: string;
  website?: string;
  billingAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FreelancerProfile {
  id: string;
  userId: string;
  bio?: string;
  hourlyRate?: number;
  skills: string[];
  rating: number;
  totalReviews: number;
  completedJobsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  accountType?: AccountType;
  isEmailVerified: boolean;
  avatarUrl?: string;
  activeOrganizationId?: string | null;
  memberships?: OrgMembershipSummary[];
  clientProfile?: ClientProfile | null;
  freelancerProfile?: FreelancerProfile | null;
  createdAt?: string;
  updatedAt?: string;
}

export function resolveAccountType(user?: Partial<User> | null): AccountType {
  if (
    user?.accountType === 'BUYER' ||
    user?.accountType === 'SUPPLIER' ||
    user?.accountType === 'BOTH'
  ) {
    return user.accountType;
  }
  const activeMembership =
    user?.memberships?.find((m) => m.organizationId === user.activeOrganizationId) ||
    user?.memberships?.[0];
  if (activeMembership?.orgType) {
    return activeMembership.orgType;
  }
  return user?.role === 'CLIENT' ? 'BUYER' : 'SUPPLIER';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}
