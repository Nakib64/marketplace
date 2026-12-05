import { Module } from '@nestjs/common';
import { AdminAuditModule } from '../admin/audit/admin-audit.module.js';
import { AdminSubscriptionsController } from './controllers/admin-subscriptions.controller.js';
import { SubscriptionsController } from './controllers/subscriptions.controller.js';
import { SubscriptionsService } from './subscriptions.service.js';

@Module({
  imports: [AdminAuditModule],
  controllers: [SubscriptionsController, AdminSubscriptionsController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
