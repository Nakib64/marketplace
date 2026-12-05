import { Module } from '@nestjs/common';
import { AdminModule } from '../admin/admin.module.js';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { AdminWithdrawalsController } from './controllers/admin-withdrawals.controller.js';
import { WalletController } from './controllers/wallet.controller.js';
import { OrgWalletSubService } from './services/org-wallet-sub.service.js';
import { WalletService } from './services/wallet.service.js';

@Module({
  imports: [AdminModule, OrganizationsModule],
  controllers: [WalletController, AdminWithdrawalsController],
  providers: [WalletService, OrgWalletSubService],
  exports: [WalletService, OrgWalletSubService],
})
export class WalletModule {}
