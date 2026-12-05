import { Module } from '@nestjs/common';
import { AdminAnalyticsModule } from './analytics/admin-analytics.module.js';
import { AdminAuditModule } from './audit/admin-audit.module.js';
import { AdminAuthModule } from './auth/admin-auth.module.js';
import { AdminCatalogModule } from './catalog/admin-catalog.module.js';
import { AdminDisputesModule } from './disputes/admin-disputes.module.js';
import { AdminGovernanceModule } from './governance/admin-governance.module.js';
import { AdminJobsModule } from './jobs/admin-jobs.module.js';
import { AdminKybModule } from './kyb/admin-kyb.module.js';
import { AdminModerationModule } from './moderation/admin-moderation.module.js';
import { AdminUsersModule } from './users/admin-users.module.js';

@Module({
  imports: [
    AdminAuthModule,
    AdminAnalyticsModule,
    AdminAuditModule,
    AdminCatalogModule,
    AdminDisputesModule,
    AdminGovernanceModule,
    AdminJobsModule,
    AdminKybModule,
    AdminModerationModule,
    AdminUsersModule,
  ],
  exports: [
    AdminAuthModule,
    AdminAnalyticsModule,
    AdminAuditModule,
    AdminCatalogModule,
    AdminDisputesModule,
    AdminGovernanceModule,
    AdminJobsModule,
    AdminKybModule,
    AdminModerationModule,
    AdminUsersModule,
  ],
})
export class AdminModule {}
