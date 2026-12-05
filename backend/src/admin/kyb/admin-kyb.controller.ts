import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { KybStatus, Role } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { AdminKybService } from './admin-kyb.service.js';

@Roles(Role.ADMIN)
@Controller('admin/kyb')
export class AdminKybController {
  constructor(private readonly kybService: AdminKybService) {}

  @Get('queue')
  getQueue(@Query('status') status?: KybStatus) {
    return this.kybService.getKybQueue(status);
  }

  @Patch('organizations/:orgId/verify')
  verifyOrganization(
    @CurrentUser('id') adminId: string,
    @Param('orgId') orgId: string,
    @Body() body: { approve: boolean; reason?: string },
  ) {
    return this.kybService.verifyOrganization(adminId, orgId, Boolean(body.approve), body.reason);
  }

  @Patch('documents/:docId/verify')
  verifyDocument(
    @CurrentUser('id') adminId: string,
    @Param('docId') docId: string,
    @Body() body: { approve: boolean; reason?: string },
  ) {
    return this.kybService.verifyDocument(adminId, docId, Boolean(body.approve), body.reason);
  }

  @Patch('bank-accounts/:bankId/verify')
  verifyBankAccount(
    @CurrentUser('id') adminId: string,
    @Param('bankId') bankId: string,
    @Body() body: { approve: boolean },
  ) {
    return this.kybService.verifyBankAccount(adminId, bankId, Boolean(body.approve));
  }
}
