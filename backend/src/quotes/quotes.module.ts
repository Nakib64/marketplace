import { Module } from '@nestjs/common';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { QueuesModule } from '../queues/queues.module.js';
import { BuyerQuotesController } from './controllers/buyer-quotes.controller.js';
import { QuotesController } from './controllers/quotes.controller.js';
import { QuotesComparisonSubService } from './services/quotes-comparison-sub.service.js';
import { QuotesNegotiationSubService } from './services/quotes-negotiation-sub.service.js';
import { QuotesSubmissionSubService } from './services/quotes-submission-sub.service.js';
import { QuotesService } from './services/quotes.service.js';

@Module({
  imports: [PrismaModule, OrganizationsModule, QueuesModule],
  controllers: [QuotesController, BuyerQuotesController],
  providers: [
    QuotesService,
    QuotesSubmissionSubService,
    QuotesComparisonSubService,
    QuotesNegotiationSubService,
  ],
  exports: [QuotesService],
})
export class QuotesModule {}
