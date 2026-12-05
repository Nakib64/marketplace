import { Module } from '@nestjs/common';
import { AdminAuditModule } from '../audit/admin-audit.module.js';
import { AdminDisputesController } from './controllers/admin-disputes.controller.js';
import { AdminDisputesQueryService } from './services/admin-disputes-query.service.js';
import { AdminDisputesVerdictsService } from './services/admin-disputes-verdicts.service.js';
import { AdminPoDisputesSubService } from './services/admin-po-disputes-sub.service.js';

@Module({
  imports: [AdminAuditModule],
  controllers: [AdminDisputesController],
  providers: [AdminDisputesQueryService, AdminDisputesVerdictsService, AdminPoDisputesSubService],
  exports: [AdminDisputesQueryService, AdminDisputesVerdictsService, AdminPoDisputesSubService],
})
export class AdminDisputesModule {}
