import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { Public } from '../../auth/decorators/public.decorator.js';
import { ContractsService } from '../services/contracts.service.js';
import { StripeService } from '../services/stripe.service.js';

@Controller('payments/stripe')
export class PaymentsController {
  constructor(
    private readonly contractsService: ContractsService,
    private readonly stripeService: StripeService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Post('success')
  @HttpCode(HttpStatus.OK)
  async handlePaymentSuccess(
    @Body() bodyPayload: any,
    @Query() queryPayload: any,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const payload = { ...(queryPayload || {}), ...(bodyPayload || {}) };
    const verified = await this.stripeService.verifyCheckoutCallback(payload, 'CONTRACT');
    if (!verified) {
      throw new ForbiddenException('Invalid or unsigned Stripe payment confirmation.');
    }
    const result = await this.contractsService.handlePaymentSuccess(payload);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000').replace(/\/+$/, '');
    const acceptsHtml = req.headers.accept?.includes('text/html') || !req.headers.accept?.includes('application/json');

    if (acceptsHtml) {
      if (result.success && result.contract) {
        return res.redirect(
          `${frontendUrl}/dashboard/contracts/${result.contract.id}?payment=success&session_id=${encodeURIComponent(payload?.tran_id || '')}`,
        );
      }
      return res.redirect(
        `${frontendUrl}/dashboard/contracts?payment=failed&reason=${encodeURIComponent(result.message)}`,
      );
    }

    return res
      .status(result.success ? HttpStatus.OK : HttpStatus.BAD_REQUEST)
      .json(result);
  }

  @Public()
  @Get('success')
  async handlePaymentSuccessRedirect(
    @Query() queryPayload: any,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    return this.handlePaymentSuccess({}, queryPayload, req, res);
  }

  @Public()
  @Post('fail')
  @HttpCode(HttpStatus.OK)
  async handlePaymentFail(
    @Body() payload: any,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000').replace(/\/+$/, '');
    const acceptsHtml = req.headers.accept?.includes('text/html') || !req.headers.accept?.includes('application/json');

    if (acceptsHtml) {
      return res.redirect(
        `${frontendUrl}/dashboard/contracts?payment=failed&session_id=${encodeURIComponent(payload?.tran_id || '')}`,
      );
    }

    return res.status(HttpStatus.OK).json({
      status: 'FAILED',
      sessionId: payload?.tran_id,
      message: 'Stripe payment authorization failed',
    });
  }

  @Public()
  @Post('cancel')
  @HttpCode(HttpStatus.OK)
  async handlePaymentCancel(
    @Body() payload: any,
    @Query('kind') kind: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000').replace(/\/+$/, '');
    const acceptsHtml = req.headers.accept?.includes('text/html') || !req.headers.accept?.includes('application/json');

    if (acceptsHtml) {
      const target = kind === 'PO' ? '/dashboard/orders' : '/dashboard/contracts';
      return res.redirect(
        `${frontendUrl}${target}?payment=cancelled&session_id=${encodeURIComponent(payload?.tran_id || '')}`,
      );
    }

    return res.status(HttpStatus.OK).json({
      status: 'CANCELLED',
      sessionId: payload?.tran_id,
      message: 'Stripe Checkout was cancelled by buyer',
    });
  }

  @Public()
  @Get('simulate/:tranId')
  async simulateStripeCheckout(
    @Param('tranId') tranId: string,
    @Query('amount') amount: string,
    @Query('kind') kind: string,
    @Query('sig') sig: string,
    @Res() res: Response,
  ) {
    const backendUrl = this.configService.get<string>('BACKEND_URL', 'http://localhost:5000').replace(/\/+$/, '');
    const normalizedKind: 'PO' | 'CONTRACT' = kind === 'PO' || tranId.startsWith('PO-') ? 'PO' : 'CONTRACT';
    if (!this.stripeService.verifyTransactionToken(tranId, normalizedKind, sig)) {
      throw new ForbiddenException('Invalid or expired Stripe checkout session signature.');
    }

    const isOrder = normalizedKind === 'PO';
    const confirmAction = isOrder
      ? `${backendUrl}/payments/stripe/po-success`
      : `${backendUrl}/payments/stripe/success`;

    const escapeHtml = (value: string) =>
      value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
    const safeTranId = escapeHtml(tranId);
    const safeSig = escapeHtml(sig);
    const safeAmount = escapeHtml(String(Number(amount || 0)));

    const formattedUsd = `$${Number(amount || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} USD`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Meridian Stripe USD Checkout (Test Mode)</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", "Segoe UI", sans-serif; background: #121524; color: #FCFCFD; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; }
    .card { background: #1C2136; border: 1px solid #2A3047; border-radius: 6px; padding: 32px; max-width: 460px; width: 100%; }
    .badge { display: inline-block; background: #254EDB; color: #fff; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 14px; }
    h2 { margin: 0 0 6px; font-size: 22px; font-weight: 700; }
    p { color: #9BA3BF; font-size: 14px; margin: 0 0 20px; }
    .info { background: #121524; border: 1px solid #2A3047; border-radius: 4px; padding: 16px; margin-bottom: 20px; font-size: 13px; }
    .row { display: flex; justify-content: space-between; margin-bottom: 10px; }
    .row:last-child { margin-bottom: 0; padding-top: 10px; border-top: 1px solid #2A3047; font-weight: 700; font-size: 15px; color: #0F9D68; }
    .btn { display: block; width: 100%; padding: 13px 16px; border: none; border-radius: 999px; font-weight: 700; font-size: 14px; cursor: pointer; margin-top: 10px; }
    .btn-pay { background: #254EDB; color: #FFFFFF; }
    .btn-pay:hover { background: #1D3EB5; }
    .btn-cancel { background: transparent; color: #9BA3BF; border: 1px solid #2A3047; }
    .btn-cancel:hover { color: #FFFFFF; border-color: #52586B; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">STRIPE CHECKOUT · USD TEST MODE</span>
    <h2>Fund Meridian Escrow</h2>
    <p>Authorize your USD payment via Stripe Card or Corporate ACH Direct Debit.</p>

    <div class="info">
      <div class="row"><span>Stripe Session Ref</span><code>${safeTranId}</code></div>
      <div class="row"><span>Checkout Rail</span><span>Stripe USD (Card / ACH)</span></div>
      <div class="row"><span>Escrow Deposit</span><span>${formattedUsd}</span></div>
    </div>

    <form method="POST" action="${confirmAction}">
      <input type="hidden" name="tran_id" value="${safeTranId}" />
      <input type="hidden" name="session_id" value="${safeTranId}" />
      <input type="hidden" name="sig" value="${safeSig}" />
      <input type="hidden" name="amount" value="${safeAmount}" />
      <input type="hidden" name="payment_status" value="paid" />
      <input type="hidden" name="status" value="VALID" />
      <button type="submit" class="btn btn-pay">Pay ${formattedUsd} with Stripe &rarr;</button>
    </form>

    <form method="POST" action="${backendUrl}/payments/stripe/cancel?kind=${isOrder ? 'PO' : 'CONTRACT'}">
      <input type="hidden" name="tran_id" value="${safeTranId}" />
      <button type="submit" class="btn btn-cancel">Cancel &amp; Return</button>
    </form>
  </div>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  }
}
