import { Body, Controller, ForbiddenException, Get, Param, Patch, Post, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Role } from '@prisma/client';
import { AuditLoggerService } from '../../admin/audit/services/audit-logger.service.js';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Public } from '../../auth/decorators/public.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { StripeService } from '../../contracts/services/stripe.service.js';
import { VerifyDepositProofDto } from '../dto/order-fulfillment.dto.js';
import { OrdersService } from '../services/orders.service.js';

@Controller()
export class AdminDepositProofsController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly auditLogger: AuditLoggerService,
    private readonly stripeService: StripeService,
  ) {}

  @Public()
  @Post('payments/stripe/po-success')
  async confirmStripePoPost(
    @Body('tran_id') tranId: string,
    @Body('sig') sig: string,
    @Body('session_id') sessionId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const verified = await this.stripeService.verifyCheckoutCallback(
      { tran_id: tranId, sig, session_id: sessionId },
      'PO',
    );
    if (!verified) {
      throw new ForbiddenException('Invalid or unsigned Stripe PO payment confirmation.');
    }
    const result = await this.ordersService.confirmStripeSession(tranId);
    if (req.headers.accept?.includes('text/html')) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      res.redirect(`${frontendUrl}/dashboard/orders/${result.id}?payment=success`);
      return;
    }
    return result;
  }

  @Public()
  @Get('payments/stripe/po-success')
  async confirmStripePoGet(
    @Query('tran_id') tranId: string,
    @Query('sig') sig: string,
    @Query('session_id') sessionId: string,
    @Res() res: Response,
  ) {
    const verified = await this.stripeService.verifyCheckoutCallback(
      { tran_id: tranId, sig, session_id: sessionId },
      'PO',
    );
    if (!verified) {
      throw new ForbiddenException('Invalid or unsigned Stripe PO payment confirmation.');
    }
    const result = await this.ordersService.confirmStripeSession(tranId);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/dashboard/orders/${result.id}?payment=success`);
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
