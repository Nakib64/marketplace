import { Module } from '@nestjs/common';
import { AdminAuditModule } from '../audit/admin-audit.module.js';
import { AdminGovernanceController } from './admin-governance.controller.js';
import { AdminGovernanceService } from './admin-governance.service.js';
import { AuditChainSubService } from './audit-chain-sub.service.js';

@Module({
  imports: [AdminAuditModule],
  controllers: [AdminGovernanceController],
  providers: [AdminGovernanceService, AuditChainSubService],
  exports: [AdminGovernanceService, AuditChainSubService],
})
export class AdminGovernanceModule {}
