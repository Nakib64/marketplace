import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { OrgRole, Role } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { RequireEmailVerified } from '../../auth/decorators/require-email-verified.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { RequestOrgWithdrawalDto } from '../dto/org-withdrawal.dto.js';
import { RequestWithdrawalDto } from '../dto/request-withdrawal.dto.js';
import { OrgWalletSubService } from '../services/org-wallet-sub.service.js';
import { WalletService } from '../services/wallet.service.js';

@Controller('wallet')
export class WalletController {
  constructor(
    private readonly walletService: WalletService,
    private readonly orgWallet: OrgWalletSubService,
  ) {}

  @Get('balance')
  async getWalletBalance(@CurrentUser('id') userId: string) {
    return this.walletService.getWalletBalance(userId);
  }

  @Roles(Role.FREELANCER)
  @RequireEmailVerified()
  @Post('withdraw')
  async requestWithdrawal(
    @CurrentUser('id') freelancerId: string,
    @Body() dto: RequestWithdrawalDto,
  ) {
    return this.walletService.requestWithdrawal(freelancerId, dto);
  }

  @UseGuards(OrgMemberGuard)
  @Get('organization')
  getOrganizationLedger(@CurrentOrg('organizationId') orgId: string) {
    return this.orgWallet.getOrganizationLedger(orgId);
  }

  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER)
  @RequireEmailVerified()
  @Post('organization/withdraw')
  requestOrganizationPayout(
    @CurrentOrg('organizationId') orgId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: RequestOrgWithdrawalDto,
  ) {
    return this.orgWallet.requestOrganizationPayout(orgId, userId, dto);
  }
}
