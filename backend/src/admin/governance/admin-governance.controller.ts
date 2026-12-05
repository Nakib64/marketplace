import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { GovernanceActionStatus, Role } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { AdminGovernanceService } from './admin-governance.service.js';
import { AuditChainSubService } from './audit-chain-sub.service.js';

@Roles(Role.ADMIN)
@Controller('admin/governance')
export class AdminGovernanceController {
  constructor(
    private readonly governanceService: AdminGovernanceService,
    private readonly auditChainSub: AuditChainSubService,
  ) {}

  @Get('action-requests')
  listRequests(@Query('status') status?: GovernanceActionStatus) {
    return this.governanceService.listActionRequests(status);
  }

  @Post('action-requests')
  createRequest(
    @CurrentUser('id') adminId: string,
    @Body() body: { actionType: string; targetType: string; targetId: string; amount?: number; payload?: Record<string, unknown>; reason?: string },
  ) {
    return this.governanceService.createActionRequest(adminId, body);
  }

  @Post('action-requests/:id/approve')
  approveRequest(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() body: { reason?: string },
  ) {
    return this.governanceService.resolveActionRequest(adminId, id, true, body?.reason);
  }

  @Post('action-requests/:id/reject')
  rejectRequest(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() body: { reason?: string },
  ) {
    return this.governanceService.resolveActionRequest(adminId, id, false, body?.reason);
  }

  @Get('audit-chain/verify')
  verifyAuditChain() {
    return this.auditChainSub.verifyAuditChain();
  }

  @Get('collusion-radar')
  getCollusionRadar() {
    return this.auditChainSub.getCollusionAndSlaAlerts();
  }
}
