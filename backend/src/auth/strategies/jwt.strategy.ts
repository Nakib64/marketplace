import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  ACCESS_TOKEN_COOKIE,
  ADMIN_ACCESS_TOKEN_COOKIE,
} from '../utils/cookie.util.js';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  userType?: 'USER' | 'ADMIN';
  accountType?: 'BUYER' | 'SUPPLIER' | 'BOTH';
  orgType?: string;
  activeOrgId?: string | null;
}

function decodeUnverifiedUserType(rawToken: string): string | undefined {
  try {
    const parts = rawToken.split('.');
    if (parts.length !== 3) return undefined;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return payload?.userType;
  } catch {
    return undefined;
  }
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const userSecret =
      configService.get<string>('JWT_ACCESS_SECRET') ||
      configService.get<string>('JWT_SECRET', 'fallback_jwt_secret_dev');
    const adminSecret =
      configService.get<string>('JWT_ADMIN_ACCESS_SECRET') || userSecret;

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {
          return (request as any)?.verifiedRawToken || null;
        },
        (request: Request) => {
          if (!request || !request.cookies) {
            return null;
          }
          const url = request.originalUrl || request.url || '';
          // Strictly isolate staff vs customer session cookies by route namespace
          if (url.startsWith('/admin')) {
            return request.cookies[ADMIN_ACCESS_TOKEN_COOKIE] || null;
          }
          return request.cookies[ACCESS_TOKEN_COOKIE] || null;
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      passReqToCallback: true,
      secretOrKeyProvider: (
        request: Request,
        rawJwtToken: string,
        done: (err: any, secret?: string | Buffer) => void,
      ) => {
        const url = request?.originalUrl || request?.url || '';
        const tokenUserType = decodeUnverifiedUserType(rawJwtToken);
        if (url.startsWith('/admin') || tokenUserType === 'ADMIN') {
          return done(null, adminSecret);
        }
        return done(null, userSecret);
      },
    });
  }

  async validate(request: Request, payload: JwtPayload) {
    const url = request?.originalUrl || request?.url || '';

    if (payload.userType === 'ADMIN') {
      const admin = await this.prisma.admin.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
        },
      });

      if (!admin || !admin.isActive) {
        throw new UnauthorizedException('Admin account is inactive or not found.');
      }

      return {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        userType: 'ADMIN' as const,
      };
    }

    if (url.startsWith('/admin')) {
      throw new UnauthorizedException('Customer token cannot access admin endpoints.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        role: true,
        isEmailVerified: true,
        isBanned: true,
      },
    });

    if (!user || user.isBanned) {
      throw new UnauthorizedException('User account is invalid or suspended.');
    }

    return {
      ...user,
      userType: 'USER' as const,
      accountType:
        payload.accountType || (user.role === 'CLIENT' ? 'BUYER' : 'SUPPLIER'),
      activeOrgId: payload.activeOrgId ?? null,
    };
  }
}
