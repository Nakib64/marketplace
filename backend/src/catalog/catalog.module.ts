import { Module } from '@nestjs/common';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CatalogController } from './controllers/catalog.controller.js';
import { SupplierCatalogController } from './controllers/supplier-catalog.controller.js';
import { CatalogMutationSubService } from './services/catalog-mutation-sub.service.js';
import { CatalogQuerySubService } from './services/catalog-query-sub.service.js';
import { CatalogService } from './services/catalog.service.js';

@Module({
  imports: [PrismaModule, OrganizationsModule],
  controllers: [CatalogController, SupplierCatalogController],
  providers: [CatalogService, CatalogQuerySubService, CatalogMutationSubService],
  exports: [CatalogService],
})
export class CatalogModule {}
