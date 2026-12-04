import { describe, it, expect, vi } from 'vitest';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { AdminRole, Role } from '@prisma/client';
import { CircuitBreakerGuard } from '../common/guards/circuit-breaker.guard.js';
import { AdminAuditInterceptor } from '../admin/audit/interceptors/admin-audit.interceptor.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RateLimitGuard } from '../auth/guards/rate-limit.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { EmailVerifiedGuard } from '../auth/guards/email-verified.guard.js';
import { ChatGateway } from './chat.gateway.js';

describe('Global Guards and Interceptors on WS Context', () => {
  const mockWsContext = {
    getType: () => 'ws',
    switchToHttp: () => ({
      getRequest: () => undefined,
      getResponse: () => undefined,
    }),
    getHandler: () => () => {},
    getClass: () => class {},
  } as unknown as ExecutionContext;

  it('CircuitBreakerGuard safely allows WS context', async () => {
    const guard = new CircuitBreakerGuard({
      isMaintenanceMode: vi.fn(),
      isPayoutsKilled: vi.fn(),
      isEscrowKilled: vi.fn(),
    } as any);

    const result = await guard.canActivate(mockWsContext);
    expect(result).toBe(true);
  });

  it('AdminAuditInterceptor safely allows WS context', () => {
    const interceptor = new AdminAuditInterceptor({} as any);
    const mockNext = { handle: vi.fn().mockReturnValue('mock_handled') };
    const result = interceptor.intercept(mockWsContext, mockNext as any);
    expect(result).toBe('mock_handled');
    expect(mockNext.handle).toHaveBeenCalled();
  });

  it('JwtAuthGuard safely allows WS context', async () => {
    const guard = new JwtAuthGuard({
      getAllAndOverride: vi.fn().mockReturnValue(false),
    } as any);

    const result = await guard.canActivate(mockWsContext);
    expect(result).toBe(true);
  });

  it('RateLimitGuard safely allows WS context', async () => {
    const guard = new RateLimitGuard(
      { getAllAndOverride: vi.fn().mockReturnValue(null) } as any,
      {} as any,
    );
    const result = await guard.canActivate(mockWsContext);
    expect(result).toBe(true);
  });

  it('RolesGuard safely allows WS context', () => {
    const guard = new RolesGuard({ getAllAndOverride: vi.fn().mockReturnValue([]) } as any);
    const result = guard.canActivate(mockWsContext);
    expect(result).toBe(true);
  });

  it('EmailVerifiedGuard safely allows WS context', () => {
    const guard = new EmailVerifiedGuard({ getAllAndOverride: vi.fn().mockReturnValue(true) } as any);
    const result = guard.canActivate(mockWsContext);
    expect(result).toBe(true);
  });
});

describe('RolesGuard Strict Staff Isolation', () => {
  const createHttpCtx = (user: any, requiredRoles: any[]) => {
    const reflector = { getAllAndOverride: vi.fn().mockReturnValue(requiredRoles) } as any;
    const ctx = {
      getType: () => 'http',
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
      getHandler: () => () => {},
      getClass: () => class {},
    } as unknown as ExecutionContext;
    return { guard: new RolesGuard(reflector), ctx };
  };

  it('blocks MODERATOR from Role.ADMIN routes', () => {
    const { guard, ctx } = createHttpCtx(
      { id: 'm1', role: AdminRole.MODERATOR, userType: 'ADMIN' },
      [Role.ADMIN],
    );
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('allows MODERATOR when AdminRole.MODERATOR is explicitly allowed', () => {
    const { guard, ctx } = createHttpCtx(
      { id: 'm1', role: AdminRole.MODERATOR, userType: 'ADMIN' },
      [AdminRole.ADMIN, AdminRole.MODERATOR],
    );
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('blocks customer token with legacy Role.ADMIN without userType ADMIN', () => {
    const { guard, ctx } = createHttpCtx(
      { id: 'u1', role: Role.ADMIN, userType: 'USER' },
      [Role.ADMIN],
    );
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});

describe('ChatGateway Room Membership Security', () => {
  it('blocks non-participant from joining conversation room', async () => {
    const chatServiceMock = {
      getConversation: vi.fn().mockRejectedValue(new ForbiddenException('Not a participant')),
    };
    const gateway = new ChatGateway({} as any, {} as any, {} as any, chatServiceMock as any);
    const mockSocket: any = {
      id: 'sock-1',
      data: { userId: 'intruder-1' },
      join: vi.fn(),
    };

    const res = await gateway.handleJoinConversation(mockSocket, { conversationId: 'conv-1' });
    expect(mockSocket.join).not.toHaveBeenCalled();
    expect(res).toEqual({ error: 'Not a participant' });
  });

  it('allows verified participant to join conversation room', async () => {
    const chatServiceMock = {
      getConversation: vi.fn().mockResolvedValue({ id: 'conv-1' }),
    };
    const gateway = new ChatGateway({} as any, {} as any, {} as any, chatServiceMock as any);
    const mockSocket: any = {
      id: 'sock-2',
      data: { userId: 'client-1' },
      join: vi.fn(),
    };

    const res = await gateway.handleJoinConversation(mockSocket, { conversationId: 'conv-1' });
    expect(mockSocket.join).toHaveBeenCalledWith('conversation_conv-1');
    expect(res).toEqual({ status: 'joined', conversationId: 'conv-1' });
  });

  it('blocks non-participant from emitting typing event', async () => {
    const emitMock = vi.fn();
    const chatServiceMock = {
      getConversation: vi.fn().mockRejectedValue(new ForbiddenException('Forbidden')),
    };
    const gateway = new ChatGateway({} as any, {} as any, {} as any, chatServiceMock as any);
    const mockSocket: any = {
      id: 'sock-3',
      data: { userId: 'intruder-1', verifiedRooms: new Set() },
      to: vi.fn(() => ({ emit: emitMock })),
    };

    const res = await gateway.handleTyping(mockSocket, { conversationId: 'conv-1', isTyping: true });
    expect(emitMock).not.toHaveBeenCalled();
    expect(res).toEqual({ error: 'Forbidden' });
  });
});
