import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { OrganizationsController } from './controllers/organizations.controller.js';
import { SuppliersController } from './controllers/suppliers.controller.js';
import { KybVerifiedGuard } from './guards/kyb-verified.guard.js';
import { OrgMemberGuard } from './guards/org-member.guard.js';
import { BankAccountsSubService } from './services/bank-accounts-sub.service.js';
import { OrgMembershipSubService } from './services/org-membership-sub.service.js';
import { OrganizationsService } from './services/organizations.service.js';
import { SuppliersQuerySubService } from './services/suppliers-query-sub.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [OrganizationsController, SuppliersController],
  providers: [
    OrganizationsService,
    OrgMembershipSubService,
    BankAccountsSubService,
    SuppliersQuerySubService,
    OrgMemberGuard,
    KybVerifiedGuard,
  ],
  exports: [OrganizationsService, OrgMemberGuard, KybVerifiedGuard],
})
export class OrganizationsModule {}
