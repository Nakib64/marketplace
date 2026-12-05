import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { BillingCycle, OrgRole, SubscriptionTierSlug } from '@prisma/client';
import { Public } from '../../auth/decorators/public.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { SubscriptionsService } from '../subscriptions.service.js';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Public()
  @Get('plans')
  listPlans() {
    return this.subscriptionsService.listActivePlans();
  }

  @UseGuards(OrgMemberGuard)
  @Get('my')
  getMyOverview(@CurrentOrg('organizationId') orgId: string) {
    return this.subscriptionsService.getOrgOverview(orgId);
  }

  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER)
  @Post('upgrade')
  upgrade(
    @CurrentOrg('organizationId') orgId: string,
    @Body() body: { planSlug: SubscriptionTierSlug; billingCycle?: BillingCycle; paymentMethod?: 'WALLET' | 'ADMIN_GRANT' },
  ) {
    return this.subscriptionsService.upgradeOrganization(orgId, body.planSlug, body.billingCycle, body.paymentMethod);
  }
}
