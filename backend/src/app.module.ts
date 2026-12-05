import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthMiddleware } from './auth/middleware/auth.middleware.js';
import { EmailVerifiedGuard } from './auth/guards/email-verified.guard.js';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard.js';
import { RateLimitGuard } from './auth/guards/rate-limit.guard.js';
import { RolesGuard } from './auth/guards/roles.guard.js';
import { CircuitBreakerGuard } from './common/guards/circuit-breaker.guard.js';
import { AdminAuditInterceptor } from './admin/audit/interceptors/admin-audit.interceptor.js';
import { PrismaModule } from './prisma/prisma.module.js';

import { AdminModule } from './admin/admin.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { CmsModule } from './cms/cms.module.js';
import { ContractsModule } from './contracts/contracts.module.js';
import { JobsModule } from './jobs/jobs.module.js';
import { ProposalsModule } from './proposals/proposals.module.js';
import { ReviewsModule } from './reviews/reviews.module.js';
import { UsersModule } from './users/users.module.js';
import { UploadModule } from './upload/upload.module.js';
import { WalletModule } from './wallet/wallet.module.js';
import { ChatModule } from './chat/chat.module.js';
import { RedisModule } from './redis/redis.module.js';
import { QueuesModule } from './queues/queues.module.js';
import { MailModule } from './mail/mail.module.js';
import { KybModule } from './kyb/kyb.module.js';
import { OrganizationsModule } from './organizations/organizations.module.js';
import { CatalogModule } from './catalog/catalog.module.js';
import { RfqsModule } from './rfqs/rfqs.module.js';
import { QuotesModule } from './quotes/quotes.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { SubscriptionsModule } from './subscriptions/subscriptions.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    RedisModule,
    QueuesModule,
    MailModule,
    AuthModule,
    UsersModule,
    UploadModule,
    JobsModule,
    CategoriesModule,
    CmsModule,
    ProposalsModule,
    ContractsModule,
    ReviewsModule,
    WalletModule,
    AdminModule,
    ChatModule,
    OrganizationsModule,
    KybModule,
    CatalogModule,
    RfqsModule,
    QuotesModule,
    OrdersModule,
    SubscriptionsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: RateLimitGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CircuitBreakerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: EmailVerifiedGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: AdminAuditInterceptor,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('*');
  }
}
