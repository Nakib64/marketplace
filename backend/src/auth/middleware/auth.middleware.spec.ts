import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthMiddleware, isPublicApiEndpoint } from './auth.middleware.js';

describe('AuthMiddleware & Public/Private API Boundaries', () => {
  it('classifies public auth/marketing routes vs private authenticated data routes accurately', () => {
    expect(isPublicApiEndpoint('GET', '/')).toBe(true);
    expect(isPublicApiEndpoint('GET', '/health')).toBe(true);
    expect(isPublicApiEndpoint('GET', '/cms/homepage')).toBe(true);
    expect(isPublicApiEndpoint('POST', '/auth/login')).toBe(true);

    // Marketplace data & private routes that MUST require JWT auth
    expect(isPublicApiEndpoint('GET', '/products')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/products/kraft-box')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/categories')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/suppliers')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/suppliers/bengal-mills')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/rfqs')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/rfqs/q1-export')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/cms/stats')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/orders')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/wallet/balance')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/buyer/rfqs')).toBe(false);
    expect(isPublicApiEndpoint('POST', '/rfqs/123/clarifications')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/jobs/abc-123')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/jobs/my-jobs')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/jobs/123/proposals')).toBe(false);
    expect(isPublicApiEndpoint('POST', '/jobs')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/chat/attachments/secret.pdf')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/uploads/chat/secret.pdf')).toBe(false);
    expect(isPublicApiEndpoint('GET', '/admin/withdrawals')).toBe(false);
  });

  it('blocks unauthenticated requests on private routes and allows valid JWT tokens', async () => {
    const jwtMock: any = {
      verifyAsync: vi.fn().mockResolvedValue({
        sub: 'u-1',
        userType: 'USER',
        accountType: 'BUYER',
      }),
    };
    const configMock: any = {
      get: vi.fn((key: string, def?: string) => (key === 'JWT_ACCESS_SECRET' ? 'secret' : def)),
    };
    const middleware = new AuthMiddleware(jwtMock, configMock);
    const next = vi.fn();

    await expect(
      middleware.use({ method: 'GET', originalUrl: '/orders', cookies: {}, headers: {} } as any, {} as any, next),
    ).rejects.toThrow(UnauthorizedException);

    await middleware.use(
      {
        method: 'GET',
        originalUrl: '/orders',
        cookies: { access_token: 'valid.jwt.token' },
        headers: {},
      } as any,
      {} as any,
      next,
    );
    expect(next).toHaveBeenCalledTimes(1);

    // Rejects customer userType tokens on /admin/*
    await expect(
      middleware.use(
        {
          method: 'GET',
          originalUrl: '/admin/withdrawals',
          cookies: { admin_access_token: `h.${Buffer.from(JSON.stringify({ userType: 'USER' })).toString('base64url')}.s` },
          headers: {},
        } as any,
        {} as any,
        next,
      ),
    ).rejects.toThrow(UnauthorizedException);
  });
});
