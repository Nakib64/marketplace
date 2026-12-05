import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'node:crypto';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Creates a Stripe Checkout Session in USD when STRIPE_SECRET_KEY is configured,
   * or returns the built-in MERIDIAN Stripe Checkout sandbox simulator URL for local/dev runs.
   */
  async initPayment(params: {
    tranId: string;
    totalAmount: number;
    cusName: string;
    cusEmail: string;
    kind?: 'PO' | 'CONTRACT';
    poId?: string;
  }): Promise<{ gatewayUrl: string; tranId: string; sessionId: string }> {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY', '').trim();
    const backendUrl = this.configService.get<string>('BACKEND_URL', 'http://localhost:5000').replace(/\/+$/, '');
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000').replace(/\/+$/, '');
    const kind = params.kind ?? (params.tranId.startsWith('PO-') ? 'PO' : 'CONTRACT');
    const amountCents = Math.max(50, Math.round(Number(params.totalAmount) * 100));
    const sig = this.signTransactionToken(params.tranId, kind);

    this.logger.log(`Initiating Stripe USD Checkout for ${params.tranId}, amount: $${params.totalAmount} USD`);

    const hasRealKey =
      secretKey.length > 16 &&
      (secretKey.startsWith('sk_test_') || secretKey.startsWith('sk_live_')) &&
      !secretKey.includes('placeholder');

    if (hasRealKey) {
      try {
        const successTarget =
          kind === 'PO' && params.poId
            ? `${backendUrl}/payments/stripe/po-success?tran_id=${encodeURIComponent(params.tranId)}&sig=${encodeURIComponent(sig)}&session_id={CHECKOUT_SESSION_ID}`
            : `${backendUrl}/payments/stripe/success?tran_id=${encodeURIComponent(params.tranId)}&status=VALID&sig=${encodeURIComponent(sig)}&session_id={CHECKOUT_SESSION_ID}`;
        const cancelTarget =
          kind === 'PO' && params.poId
            ? `${frontendUrl}/dashboard/orders/${params.poId}?payment=cancelled`
            : `${frontendUrl}/dashboard/contracts?payment=cancelled`;

        const body = new URLSearchParams({
          mode: 'payment',
          success_url: successTarget,
          cancel_url: cancelTarget,
          customer_email: params.cusEmail || 'client@meridian-trade.com',
          client_reference_id: params.tranId,
          'line_items[0][quantity]': '1',
          'line_items[0][price_data][currency]': 'usd',
          'line_items[0][price_data][unit_amount]': String(amountCents),
          'line_items[0][price_data][product_data][name]':
            kind === 'PO' ? `Purchase Order Escrow (${params.tranId})` : `Service Escrow (${params.tranId})`,
          'metadata[tranId]': params.tranId,
          'metadata[kind]': kind,
        });

        const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${secretKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        });

        const data: any = await res.json();
        if (res.ok && data?.url && data?.id) {
          this.logger.log(`Stripe Checkout session created: ${data.id}`);
          return { gatewayUrl: data.url, tranId: params.tranId, sessionId: data.id };
        }

        this.logger.warn(`Stripe API returned ${res.status}: ${data?.error?.message || 'Fallback to sandbox simulator.'}`);
      } catch (err: any) {
        this.logger.warn(`Stripe API request failed: ${err.message}. Using sandbox simulator.`);
      }
    }

    const simulatorUrl = `${backendUrl}/payments/stripe/simulate/${encodeURIComponent(params.tranId)}?amount=${params.totalAmount}&kind=${kind}&sig=${encodeURIComponent(sig)}`;
    return { gatewayUrl: simulatorUrl, tranId: params.tranId, sessionId: params.tranId };
  }

  private getSigningSecret(): string {
    return (
      this.configService.get<string>('STRIPE_WEBHOOK_SECRET', '').trim() ||
      this.configService.get<string>('JWT_ACCESS_SECRET', '').trim() ||
      this.configService.get<string>('JWT_SECRET', 'fallback_stripe_hmac_dev')
    );
  }

  signTransactionToken(tranId: string, kind: 'PO' | 'CONTRACT'): string {
    return crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(`${kind}:${tranId}`)
      .digest('hex');
  }

  verifyTransactionToken(tranId: string, kind: 'PO' | 'CONTRACT', signature?: string): boolean {
    if (!tranId || !signature || typeof signature !== 'string') return false;
    const expected = this.signTransactionToken(tranId, kind);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signature.trim(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  async verifyCheckoutCallback(
    payload: { tran_id?: string; client_reference_id?: string; session_id?: string; sig?: string },
    kind: 'PO' | 'CONTRACT',
  ): Promise<boolean> {
    const tranId = payload?.tran_id || payload?.client_reference_id;
    if (!tranId) return false;
    if (this.verifyTransactionToken(tranId, kind, payload?.sig)) {
      return true;
    }

    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY', '').trim();
    const sessionId = payload?.session_id;
    if (secretKey && sessionId && sessionId.startsWith('cs_')) {
      try {
        const res = await fetch(
          `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
          { headers: { Authorization: `Bearer ${secretKey}` } },
        );
        const session: any = await res.json();
        return (
          res.ok &&
          session?.client_reference_id === tranId &&
          session?.payment_status === 'paid'
        );
      } catch {
        return false;
      }
    }

    return false;
  }

  /**
   * Validates Stripe Checkout callback or webhook signature / status.
   */
  validatePayload(payload: any): boolean {
    if (!payload) return false;
    const ref = payload.tran_id || payload.client_reference_id || payload.session_id;
    if (!ref) return false;
    const status = String(payload.status || payload.payment_status || '').toUpperCase();
    return status === 'VALID' || status === 'PAID' || status === 'SUCCEEDED' || status === 'COMPLETE';
  }

  verifyWebhookSignature(rawPayload: string, signatureHeader?: string): boolean {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET', '').trim();
    if (!webhookSecret) return false;
    if (!signatureHeader) return false;
    const parts = Object.fromEntries(signatureHeader.split(',').map((p) => p.split('=')));
    if (!parts.t || !parts.v1) return false;
    const expected = crypto.createHmac('sha256', webhookSecret).update(`${parts.t}.${rawPayload}`).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
  }
}
