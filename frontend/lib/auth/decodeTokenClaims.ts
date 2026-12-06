import { resolveAccountType, type AccountType, type User } from '@/types/user';

function decodeJwtPayload(token?: string | null): Record<string, any> | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const padded = parts[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(parts[1].length / 4) * 4, '=');

    const json =
      typeof atob === 'function'
        ? decodeURIComponent(
            Array.from(atob(padded))
              .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
              .join(''),
          )
        : Buffer.from(padded, 'base64').toString('utf8');

    const payload = JSON.parse(json) as Record<string, any>;
    if (typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function extractAccountTypeFromJwt(token?: string | null): AccountType | null {
  const payload = decodeJwtPayload(token);
  if (!payload || payload.userType === 'ADMIN') return null;

  const candidate = payload.accountType || payload.orgType;
  if (candidate === 'BUYER' || candidate === 'SUPPLIER' || candidate === 'BOTH') {
    return candidate;
  }
  if (payload.role === 'CLIENT') return 'BUYER';
  if (payload.role === 'FREELANCER') return 'SUPPLIER';
  return null;
}

export function resolveAccountTypeFromSession(params: {
  accessToken?: string | null;
  refreshToken?: string | null;
  tokenAccountType?: AccountType | null;
  user?: Partial<User> | null;
}): AccountType {
  return (
    extractAccountTypeFromJwt(params.accessToken) ||
    extractAccountTypeFromJwt(params.refreshToken) ||
    params.tokenAccountType ||
    resolveAccountType(params.user)
  );
}
