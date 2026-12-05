import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { BuyerRfqsController } from './controllers/buyer-rfqs.controller.js';
import { RfqsController } from './controllers/rfqs.controller.js';
import { RfqCreationSubService } from './services/rfq-creation-sub.service.js';
import { RfqSearchSubService } from './services/rfq-search-sub.service.js';
import { RfqsService } from './services/rfqs.service.js';

@Module({
  imports: [PrismaModule, AuthModule, OrganizationsModule],
  controllers: [RfqsController, BuyerRfqsController],
  providers: [RfqsService, RfqCreationSubService, RfqSearchSubService],
  exports: [RfqsService],
})
export class RfqsModule {}
