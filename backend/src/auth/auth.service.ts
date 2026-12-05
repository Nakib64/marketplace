import { Injectable } from '@nestjs/common';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { AuthCredentialsService } from './services/auth-credentials.service.js';
import { AuthTokensService } from './services/auth-tokens.service.js';
import { resolveAccountType } from './utils/account-type.util.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly credentialsService: AuthCredentialsService,
    private readonly tokensService: AuthTokensService,
  ) {}

  async register(dto: RegisterDto) {
    return this.credentialsService.register(dto);
  }

  async login(dto: LoginDto) {
    const user = await this.credentialsService.validateCredentials(dto);
    const tokens = await this.tokensService.generateTokens(user);
    const memberships = await this.credentialsService.getOrgMemberships(user.id);
    const activeOrgId = user.activeOrganizationId ?? memberships[0]?.organizationId ?? null;
    const activeMembership = memberships.find((m) => m.organizationId === activeOrgId) || memberships[0];
    const accountType = resolveAccountType(user.role, activeMembership?.orgType);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        accountType,
        isEmailVerified: user.isEmailVerified,
        activeOrganizationId: activeOrgId,
        memberships,
      },
    };
  }

  async getMe(userId: string) {
    return this.credentialsService.getSessionProfile(userId);
  }

  async refreshToken(refreshToken: string) {
    return this.tokensService.refreshTokens(refreshToken);
  }

  async logout(userId: string) {
    await this.tokensService.revokeTokens(userId);
    return { message: 'Logged out successfully.' };
  }

  async verifyEmail(identifier: { userId?: string; email?: string }, code?: string) {
    return this.credentialsService.verifyEmail(identifier, code);
  }

  async resendVerification(identifier: { userId?: string; email?: string }) {
    return this.credentialsService.resendVerification(identifier);
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    return this.credentialsService.forgotPassword(dto);
  }

  async resetPassword(dto: ResetPasswordDto) {
    return this.credentialsService.resetPassword(dto);
  }
}

