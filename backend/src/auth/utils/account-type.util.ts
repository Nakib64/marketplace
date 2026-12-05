import { OrgType, Role } from '@prisma/client';

export type AccountType = 'BUYER' | 'SUPPLIER' | 'BOTH';

/**
 * Normalizes public registration role inputs ('BUYER' | 'SUPPLIER' | 'CLIENT' | 'FREELANCER')
 * to the persisted database Role enum while enforcing customer-only registration boundaries.
 */
export function normalizeCustomerRole(rawRole: string | undefined): Role | undefined {
  if (!rawRole) return undefined;
  const upper = String(rawRole).trim().toUpperCase();
  if (upper === 'BUYER' || upper === Role.CLIENT) return Role.CLIENT;
  if (upper === 'SUPPLIER' || upper === Role.FREELANCER) return Role.FREELANCER;
  return undefined;
}

/**
 * Resolves the canonical B2B account type ('BUYER' | 'SUPPLIER' | 'BOTH')
 * from active organization typology first, falling back to Role.
 */
export function resolveAccountType(
  role?: Role | string | null,
  orgType?: OrgType | string | null,
): AccountType {
  if (orgType === OrgType.BUYER || orgType === 'BUYER') return 'BUYER';
  if (orgType === OrgType.SUPPLIER || orgType === 'SUPPLIER') return 'SUPPLIER';
  if (orgType === OrgType.BOTH || orgType === 'BOTH') return 'BOTH';
  return role === Role.CLIENT ? 'BUYER' : 'SUPPLIER';
}
