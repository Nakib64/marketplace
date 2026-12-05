import { Module } from '@nestjs/common';
import { AdminAuditModule } from '../admin/audit/admin-audit.module.js';
import { ContractsModule } from '../contracts/contracts.module.js';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AdminDepositProofsController } from './controllers/admin-deposit-proofs.controller.js';
import { OrdersController } from './controllers/orders.controller.js';
import { OrderFormationSubService } from './services/order-formation-sub.service.js';
import { OrderFulfillmentSubService } from './services/order-fulfillment-sub.service.js';
import { OrderFundingSubService } from './services/order-funding-sub.service.js';
import { OrderGrnSubService } from './services/order-grn-sub.service.js';
import { OrdersService } from './services/orders.service.js';

@Module({
  imports: [PrismaModule, OrganizationsModule, ContractsModule, AdminAuditModule],
  controllers: [OrdersController, AdminDepositProofsController],
  providers: [
    OrdersService,
    OrderFormationSubService,
    OrderFundingSubService,
    OrderFulfillmentSubService,
    OrderGrnSubService,
  ],
  exports: [OrdersService],
})
export class OrdersModule {}
