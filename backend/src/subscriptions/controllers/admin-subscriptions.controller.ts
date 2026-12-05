import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { Role, SubscriptionTierSlug } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { SubscriptionsService } from '../subscriptions.service.js';

@Roles(Role.ADMIN)
@Controller('admin/subscriptions')
export class AdminSubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Get('plans')
  listPlans() {
    return this.subscriptionsService.listAdminPlans();
  }

  @Patch('plans/:slug')
  updatePlan(
    @CurrentUser('id') adminId: string,
    @Param('slug') slug: SubscriptionTierSlug,
    @Body() body: { name?: string; monthlyPrice?: number; annualPrice?: number; maxPublishedSkus?: number; featuredSlotQuota?: number; commissionDiscountBps?: number; rfqMonthlyBidQuota?: number; isActive?: boolean },
  ) {
    return this.subscriptionsService.updateAdminPlan(adminId, slug, body);
  }

  @Get('organizations')
  listOrganizationSubscriptions() {
    return this.subscriptionsService.listOrganizationSubscriptions();
  }
}
