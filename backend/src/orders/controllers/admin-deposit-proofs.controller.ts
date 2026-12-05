import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuditLoggerService } from '../../admin/audit/services/audit-logger.service.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Public } from '../../auth/decorators/public.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { VerifyDepositProofDto } from '../dto/order-fulfillment.dto.js';
import { OrdersService } from '../services/orders.service.js';

@Controller()
export class AdminDepositProofsController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  @Public()
  @Post('payments/sslcommerz/po-success')
  confirmSslCommerzPo(@Body('tran_id') tranId: string) {
    return this.ordersService.confirmSslCommerzTran(tranId);
  }

  @Roles(Role.ADMIN)
  @Get('admin/deposit-proofs')
  listPending() {
    return this.ordersService.listPendingDepositProofs();
  }

  @Roles(Role.ADMIN)
  @Patch('admin/deposit-proofs/:proofId/verify')
  async verifyProof(@CurrentUser('id') adminId: string, @Param('proofId') proofId: string) {
    const res = await this.ordersService.verifyDepositProof(adminId, proofId, true);
    await this.auditLogger.logAction({ adminId, action: 'DEPOSIT_PROOF_VERIFIED', targetType: 'DEPOSIT_PROOF', targetId: proofId });
    return res;
  }

  @Roles(Role.ADMIN)
  @Patch('admin/deposit-proofs/:proofId/reject')
  async rejectProof(
    @CurrentUser('id') adminId: string,
    @Param('proofId') proofId: string,
    @Body() dto: VerifyDepositProofDto,
  ) {
    const res = await this.ordersService.verifyDepositProof(adminId, proofId, false, dto.rejectionReason);
    await this.auditLogger.logAction({ adminId, action: 'DEPOSIT_PROOF_REJECTED', targetType: 'DEPOSIT_PROOF', targetId: proofId });
    return res;
  }
}
