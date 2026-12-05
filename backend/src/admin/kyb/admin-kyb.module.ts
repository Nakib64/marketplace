import { Module } from '@nestjs/common';
import { AdminAuditModule } from '../audit/admin-audit.module.js';
import { AdminKybController } from './admin-kyb.controller.js';
import { AdminKybService } from './admin-kyb.service.js';

@Module({
  imports: [AdminAuditModule],
  controllers: [AdminKybController],
  providers: [AdminKybService],
  exports: [AdminKybService],
})
export class AdminKybModule {}
