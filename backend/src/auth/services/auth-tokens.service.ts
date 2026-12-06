import { createHash, randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service.js';
import { RedisService } from '../../redis/redis.service.js';
import { resolveAccountType } from '../utils/account-type.util.js';

@Injectable()
export class AuthTokensService {
  private readonly refreshTtlSeconds = 7 * 24 * 60 * 60; // 7 days

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  /**
   * Generates dual tokens using separate secrets and cryptographic salt:
   * - Access Token signed with JWT_ACCESS_SECRET (24h)
   * - Refresh Token signed with JWT_REFRESH_SECRET (7d) containing unique jti salt
   * - Stores SHA-256 hash in Redis for tamper-proof storage
   */
  async generateTokens(user: {
    id: string;
    email: string;
    role: string;
    activeOrganizationId?: string | null;
  }) {
    const accessSecret =
      this.configService.get<string>('JWT_ACCESS_SECRET') ||
      this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');
    const refreshSecret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');

    let activeOrgId: string | null = user.activeOrganizationId ?? null;
    let orgType: string | null = null;
    let orgRole: string | null = null;

    if (this.prisma.organizationMember?.findFirst) {
      const activeMembership = activeOrgId
        ? await this.prisma.organizationMember.findFirst({
            where: { userId: user.id, organizationId: activeOrgId, isActive: true },
            include: { organization: { select: { id: true, type: true } } },
          })
        : await this.prisma.organizationMember.findFirst({
            where: { userId: user.id, isActive: true },
            include: { organization: { select: { id: true, type: true } } },
            orderBy: { createdAt: 'asc' },
          });

      if (activeMembership) {
        activeOrgId = activeMembership.organizationId;
        orgType = activeMembership.organization.type;
        orgRole = activeMembership.orgRole;
      }
    }

    const accountType = resolveAccountType(user.role, orgType);

    const accessPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      userType: 'USER' as const,
      accountType,
      orgType: orgType || accountType,
      orgRole,
      activeOrgId,
    };

    // Cryptographic salt / token ID per issuance
    const salt = randomUUID();
    const refreshPayload = {
      sub: user.id,
      jti: salt,
      tokenType: 'refresh',
      userType: 'USER' as const,
      role: user.role,
      accountType,
      orgType: orgType || accountType,
      activeOrgId,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: accessSecret,
        expiresIn: '24h',
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: refreshSecret,
        expiresIn: '7d',
      }),
    ]);

    // Store SHA-256 hashed token in Redis
    const tokenHash = createHash('sha256').update(refreshToken).digest('hex');
    await this.redis.set(
      `auth:refresh:${user.id}`,
      tokenHash,
      this.refreshTtlSeconds,
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: '24h',
    };
  }

  /**
   * Validates refresh token using JWT_REFRESH_SECRET against hashed Redis value,
   * verifies account status, and rotates tokens with fresh salt.
   */
  async refreshTokens(refreshToken: string) {
    const refreshSecret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      this.configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');

    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    if (payload.tokenType !== 'refresh' || !payload.sub) {
      throw new UnauthorizedException('Invalid refresh token structure.');
    }

    const storedHash = await this.redis.get(`auth:refresh:${payload.sub}`);
    const incomingHash = createHash('sha256').update(refreshToken).digest('hex');

    // Matches hash or plaintext for backwards compatibility
    const isMatch = storedHash === incomingHash || storedHash === refreshToken;

    if (!storedHash || !isMatch) {
      // Possible token reuse / breach: revoke token family
      await this.redis.del(`auth:refresh:${payload.sub}`);
      throw new UnauthorizedException(
        'Refresh token has already been used or revoked. Please log in again.',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
        isBanned: true,
        isEmailVerified: true,
        activeOrganizationId: true,
      },
    });

    if (!user || user.isBanned) {
      await this.redis.del(`auth:refresh:${payload.sub}`);
      throw new UnauthorizedException('User account is invalid or suspended.');
    }

    // Automatic token rotation with new salt
    const tokens = await this.generateTokens(user);
    let decodedAccess: Record<string, any> | null = null;
    try {
      const part = tokens.accessToken?.split('.')[1];
      if (part) {
        decodedAccess = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
      }
    } catch {
      decodedAccess = null;
    }
    const accountType = resolveAccountType(
      user.role,
      decodedAccess?.orgType || decodedAccess?.accountType || payload.orgType,
    );

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        accountType,
        isEmailVerified: user.isEmailVerified,
        activeOrganizationId: decodedAccess?.activeOrgId ?? user.activeOrganizationId ?? null,
      },
    };
  }

  /**
   * Revokes the active refresh token for a user.
   */
  async revokeTokens(userId: string): Promise<void> {
    await this.redis.del(`auth:refresh:${userId}`);
  }
}
