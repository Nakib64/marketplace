import { Module } from '@nestjs/common';
import { AdminAnalyticsController } from './controllers/admin-analytics.controller.js';
import { AdminCategoriesStatsService } from './services/admin-categories-stats.service.js';
import { AdminFinancialsService } from './services/admin-financials.service.js';
import { AdminLiquidityService } from './services/admin-liquidity.service.js';
import { AdminDeepAnalyticsService } from './services/admin-deep-analytics.service.js';
import { AdminB2bReconciliationService } from './services/admin-b2b-reconciliation.service.js';

@Module({
  controllers: [AdminAnalyticsController],
  providers: [
    AdminFinancialsService,
    AdminLiquidityService,
    AdminCategoriesStatsService,
    AdminDeepAnalyticsService,
    AdminB2bReconciliationService,
  ],
  exports: [
    AdminFinancialsService,
    AdminLiquidityService,
    AdminCategoriesStatsService,
    AdminDeepAnalyticsService,
    AdminB2bReconciliationService,
  ],
})
export class AdminAnalyticsModule {}

