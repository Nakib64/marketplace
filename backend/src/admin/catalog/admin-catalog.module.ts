import { Module } from '@nestjs/common';
import { AdminAuditModule } from '../audit/admin-audit.module.js';
import { AdminCatalogController } from './admin-catalog.controller.js';
import { AdminCatalogService } from './admin-catalog.service.js';

@Module({
  imports: [AdminAuditModule],
  controllers: [AdminCatalogController],
  providers: [AdminCatalogService],
  exports: [AdminCatalogService],
})
export class AdminCatalogModule {}
