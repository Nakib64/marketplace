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
    return JSON.parse(new TextDecoder().decode(bytes));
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
      const valid = await crypto.subtle.verify(
        'HMAC',
        key,
        signature,
        enc.encode(`${headerB64}.${payloadB64}`),
      );
      if (!valid) return null;
    } catch {
      return null;
    }
  }

  return payload;
}

/**
 * Verifies admin dual tokens (`admin_access_token` or `admin_refresh_token`)
 * and strictly enforces `userType === 'ADMIN'` to block customer token reuse.
 */
export async function verifyAdminSessionCookies(
  adminAccessToken?: string,
  adminRefreshToken?: string,
): Promise<{ adminId: string; role?: string } | null> {
  const adminAccessSecret =
    process.env.JWT_ADMIN_ACCESS_SECRET ||
    process.env.JWT_ACCESS_SECRET ||
    process.env.JWT_SECRET;
  const adminRefreshSecret =
    process.env.JWT_ADMIN_REFRESH_SECRET ||
    process.env.JWT_REFRESH_SECRET ||
    process.env.JWT_SECRET;

  if (adminAccessToken) {
    const payload = await verifyHs256Jwt(adminAccessToken, adminAccessSecret);
    if (payload && payload.userType === 'ADMIN') {
      return { adminId: payload.sub, role: payload.role };
    }
  }

  if (adminRefreshToken) {
    const payload = await verifyHs256Jwt(adminRefreshToken, adminRefreshSecret);
    if (
      payload &&
      payload.userType === 'ADMIN' &&
      payload.tokenType === 'admin_refresh'
    ) {
      return { adminId: payload.sub, role: payload.role };
    }
  }

  return null;
}
