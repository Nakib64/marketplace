import { Module } from '@nestjs/common';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { ReviewsController } from './controllers/reviews.controller.js';
import { PoReviewsSubService } from './services/po-reviews-sub.service.js';
import { ReviewsService } from './services/reviews.service.js';

@Module({
  imports: [PrismaModule, OrganizationsModule],
  controllers: [ReviewsController],
  providers: [ReviewsService, PoReviewsSubService],
  exports: [ReviewsService, PoReviewsSubService],
})
export class ReviewsModule {}
