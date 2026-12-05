export interface VerifiedTokenSession {
  userId: string;
  userType: 'USER' | 'ADMIN';
  accountType: 'BUYER' | 'SUPPLIER' | 'BOTH';
  role?: string;
  tokenSource: 'access' | 'refresh';
}

function decodeBase64UrlToBytes(input: string): Uint8Array<ArrayBuffer> {
  const padded = input
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(padded);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlToJson(input: string): Record<string, any> | null {
  try {
    const bytes = decodeBase64UrlToBytes(input);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

async function verifyHs256Jwt(
  token: string,
  secret?: string,
): Promise<Record<string, any> | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlToJson(headerB64);
  const payload = decodeBase64UrlToJson(payloadB64);

  if (!header || header.alg !== 'HS256' || !payload || typeof payload.sub !== 'string') {
    return null;
  }

  if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) {
    return null;
  }

  if (secret && secret.trim().length > 0) {
    try {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(secret.trim()),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify'],
      );
      const signature = decodeBase64UrlToBytes(sigB64);
      const validSig = await crypto.subtle.verify(
        'HMAC',
        key,
        signature,
        enc.encode(`${headerB64}.${payloadB64}`),
      );
      if (!validSig) return null;
    } catch {
      return null;
    }
  }

  return payload;
}

function resolveTokenAccountType(payload: Record<string, any>): 'BUYER' | 'SUPPLIER' | 'BOTH' | null {
  const candidate = payload.accountType || payload.orgType;
  if (candidate === 'BUYER' || candidate === 'SUPPLIER' || candidate === 'BOTH') {
    return candidate;
  }
  if (payload.role === 'CLIENT') return 'BUYER';
  if (payload.role === 'FREELANCER') return 'SUPPLIER';
  return null;
}

/**
 * Verifies the customer dual-token session (`access_token` or fallback `refresh_token`)
 * and resolves the authenticated user's B2B account type ('BUYER' | 'SUPPLIER' | 'BOTH').
 */
export async function verifyCustomerSessionCookies(
  accessToken?: string,
  refreshToken?: string,
): Promise<VerifiedTokenSession | null> {
  const accessSecret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;

  if (accessToken) {
    const payload = await verifyHs256Jwt(accessToken, accessSecret);
    if (payload && payload.userType !== 'ADMIN') {
      const accountType = resolveTokenAccountType(payload);
      if (accountType) {
        return {
          userId: payload.sub,
          userType: 'USER',
          accountType,
          role: payload.role,
          tokenSource: 'access',
        };
      }
    }
  }

  if (refreshToken) {
    const payload = await verifyHs256Jwt(refreshToken, refreshSecret);
    if (payload && payload.tokenType === 'refresh' && payload.userType !== 'ADMIN') {
      const accountType = resolveTokenAccountType(payload) || 'BUYER';
      return {
        userId: payload.sub,
        userType: 'USER',
        accountType,
        role: payload.role,
        tokenSource: 'refresh',
      };
    }
  }

  return null;
}
