import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module.js';
import { AdminSettingsController } from './controllers/admin-settings.controller.js';
import { ContractsController } from './controllers/contracts.controller.js';
import { PaymentsController } from './controllers/payments.controller.js';
import { ContractFormationSubService } from './services/contract-formation-sub.service.js';
import { B2bPolicySubService } from './services/b2b-policy-sub.service.js';
import { ContractLifecycleSubService } from './services/contract-lifecycle-sub.service.js';
import { ContractQuerySubService } from './services/contract-query-sub.service.js';
import { ContractsService } from './services/contracts.service.js';
import { SslCommerzService } from './services/sslcommerz.service.js';

@Module({
  imports: [AdminModule],
  controllers: [ContractsController, AdminSettingsController, PaymentsController],
  providers: [
    ContractsService,
    B2bPolicySubService,
    ContractFormationSubService,
    ContractLifecycleSubService,
    ContractQuerySubService,
    SslCommerzService,
  ],
  exports: [
    ContractsService,
    B2bPolicySubService,
    ContractFormationSubService,
    ContractLifecycleSubService,
    ContractQuerySubService,
    SslCommerzService,
  ],
})
export class ContractsModule {}

