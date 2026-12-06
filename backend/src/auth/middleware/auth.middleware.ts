import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Request, Response } from 'express';
import {
  ACCESS_TOKEN_COOKIE,
  ADMIN_ACCESS_TOKEN_COOKIE,
} from '../utils/cookie.util.js';

function normalizePath(rawUrl: string): string {
  const withoutQuery = (rawUrl || '/').split('?')[0];
  if (withoutQuery.length > 1 && withoutQuery.endsWith('/')) {
    return withoutQuery.slice(0, -1);
  }
  return withoutQuery || '/';
}

function decodeJwtUserType(token: string): string | undefined {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return undefined;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return payload?.userType;
  } catch {
    return undefined;
  }
}

/**
 * Explicit allowlist of public HTTP API routes that do not require an access token.
 * All catalog, supplier, RFQ, order, review, wallet, and workspace data require authentication.
 */
export function isPublicApiEndpoint(method: string, path: string): boolean {
  const upperMethod = method.toUpperCase();
  if (upperMethod === 'OPTIONS') return true;

  if (upperMethod === 'GET' && (path === '/' || path === '/health')) return true;

  const publicAuthPostPaths = new Set([
    '/auth/register',
    '/auth/login',
    '/auth/refresh',
    '/auth/verify-email',
    '/auth/resend-verification',
    '/auth/forgot-password',
    '/auth/reset-password',
    '/admin/auth/login',
    '/admin/auth/2fa/verify-login',
    '/admin/auth/refresh',
  ]);
  if (upperMethod === 'POST' && publicAuthPostPaths.has(path)) return true;

  if (
    (upperMethod === 'GET' || upperMethod === 'POST') &&
    (path === '/payments/stripe/success' || path === '/payments/stripe/po-success')
  ) {
    return true;
  }
  if (
    upperMethod === 'POST' &&
    (path === '/payments/stripe/fail' || path === '/payments/stripe/cancel')
  ) {
    return true;
  }
  if (upperMethod === 'GET' && /^\/payments\/stripe\/simulate\/[^/]+$/.test(path)) {
    return true;
  }

  if (upperMethod === 'GET' && path === '/cms/homepage') {
    return true;
  }

  return false;
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async use(req: Request, _res: Response, next: NextFunction) {
    const cleanPath = normalizePath(req.originalUrl || req.url);
    if (isPublicApiEndpoint(req.method, cleanPath)) {
      return next();
    }

    const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/');
    const cookieToken = isAdminRoute
      ? req.cookies?.[ADMIN_ACCESS_TOKEN_COOKIE]
      : req.cookies?.[ACCESS_TOKEN_COOKIE];
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;

    const candidates = [cookieToken, bearerToken].filter(
      (value, idx, arr): value is string => Boolean(value) && arr.indexOf(value) === idx,
    );

    if (candidates.length === 0) {
      throw new UnauthorizedException('Authentication token required to access private API.');
    }

    const userAccessSecret =
      this.configService.get<string>('JWT_ACCESS_SECRET') ||
      this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');
    const adminAccessSecret =
      this.configService.get<string>('JWT_ADMIN_ACCESS_SECRET') || userAccessSecret;

    for (const token of candidates) {
      const tokenUserType = decodeJwtUserType(token);
      if (isAdminRoute && tokenUserType !== 'ADMIN') {
        continue;
      }

      const secret =
        isAdminRoute || tokenUserType === 'ADMIN' ? adminAccessSecret : userAccessSecret;

      try {
        const verified = await this.jwtService.verifyAsync(token, { secret });
        (req as any).verifiedRawToken = token;
        (req as any).verifiedTokenPayload = verified;
        return next();
      } catch {
        // Fall through to next candidate token (e.g. fresh Bearer token when cookie is stale)
      }
    }

    if (isAdminRoute) {
      throw new UnauthorizedException('Staff authentication token required.');
    }
    throw new UnauthorizedException('Invalid or expired authentication token.');
  }
}
