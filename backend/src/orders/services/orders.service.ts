import { Injectable, NotFoundException } from '@nestjs/common';
import { DepositProofStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateDirectOrderDto, CreateOrderFromQuoteDto } from '../dto/create-order.dto.js';
import type { CreateShipmentDto, SubmitDepositProofDto, SubmitGrnDto } from '../dto/order-fulfillment.dto.js';
import { buildOrderDocumentPdf } from '../utils/order-pdf.util.js';
import { OrderFormationSubService } from './order-formation-sub.service.js';
import { OrderFulfillmentSubService } from './order-fulfillment-sub.service.js';
import { OrderFundingSubService } from './order-funding-sub.service.js';
import { OrderGrnSubService } from './order-grn-sub.service.js';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly formationSub: OrderFormationSubService,
    private readonly fundingSub: OrderFundingSubService,
    private readonly fulfillmentSub: OrderFulfillmentSubService,
    private readonly grnSub: OrderGrnSubService,
  ) {}

  listOrders(orgId: string) {
    return this.fulfillmentSub.listOrganizationOrders(orgId);
  }

  async getEscrowBankCoordinates() {
    const setting = await this.prisma.platformSetting.findUnique({ where: { id: 'default' } });
    return {
      bankName: setting?.escrowBankName || process.env.COMPANY_ESCROW_BANK_NAME || 'Column N.A. Commercial Escrow',
      branch: setting?.escrowBankBranch || process.env.COMPANY_ESCROW_BRANCH || 'San Francisco Commercial Treasury, CA',
      accountName: setting?.escrowBankAccountName || process.env.COMPANY_ESCROW_ACCOUNT_NAME || 'Meridian Procurement Escrow Trust',
      accountNumber: setting?.escrowBankAccountNumber || process.env.COMPANY_ESCROW_ACCOUNT_NO || '400981204451',
      routingNumber: setting?.escrowBankRoutingNumber || process.env.COMPANY_ESCROW_ROUTING_NO || '121145349',
    };
  }

  listPendingApprovals(buyerOrgId: string) {
    return this.fulfillmentSub.listPendingApprovals(buyerOrgId);
  }

  getOrderDetail(orgId: string, poId: string) {
    return this.fulfillmentSub.getOrderDetail(orgId, poId);
  }

  createFromQuote(buyerOrgId: string, userId: string, dto: CreateOrderFromQuoteDto) {
    return this.formationSub.createFromQuote(buyerOrgId, userId, dto);
  }

  createDirectOrder(buyerOrgId: string, userId: string, dto: CreateDirectOrderDto) {
    return this.formationSub.createDirectOrder(buyerOrgId, userId, dto);
  }

  approveInternalOrder(buyerOrgId: string, approverId: string, poId: string) {
    return this.fulfillmentSub.approveInternalOrder(buyerOrgId, approverId, poId);
  }

  initiateStripe(buyerOrgId: string, email: string, poId: string) {
    return this.fundingSub.initiateStripe(buyerOrgId, email, poId);
  }

  submitDepositProof(buyerOrgId: string, userId: string, poId: string, dto: SubmitDepositProofDto) {
    return this.fundingSub.submitDepositProof(buyerOrgId, userId, poId, dto);
  }

  async confirmStripeSession(tranId: string) {
    const po = await this.prisma.purchaseOrder.findUnique({ where: { stripeSessionId: tranId } });
    if (!po) throw new NotFoundException('Transaction reference not found.');
    return this.fundingSub.fundOrderAtomically(po.id);
  }

  listPendingDepositProofs() {
    return this.prisma.escrowDepositProof.findMany({
      where: { status: DepositProofStatus.PENDING },
      orderBy: { createdAt: 'asc' },
      include: { purchaseOrder: { select: { id: true, poNumber: true, escrowAmount: true } } },
    });
  }

  verifyDepositProof(adminId: string, proofId: string, approve: boolean, reason?: string) {
    return this.fundingSub.verifyDepositProof(adminId, proofId, approve, reason);
  }

  startProduction(supplierOrgId: string, poId: string) {
    return this.fulfillmentSub.startProduction(supplierOrgId, poId);
  }

  logShipment(supplierOrgId: string, poId: string, dto: CreateShipmentDto) {
    return this.fulfillmentSub.logShipment(supplierOrgId, poId, dto);
  }

  submitGrn(buyerOrgId: string, userId: string, poId: string, dto: SubmitGrnDto) {
    return this.grnSub.submitGrn(buyerOrgId, userId, poId, dto);
  }

  async generateDocumentPdf(orgId: string, poId: string, kind: 'PO' | 'INVOICE') {
    const po = await this.fulfillmentSub.getOrderDetail(orgId, poId);
    const inv = po.invoices[0];
    return buildOrderDocumentPdf({
      docTitle: kind === 'INVOICE' ? 'TAX / VAT INVOICE' : 'PURCHASE ORDER',
      docNumber: kind === 'INVOICE' ? inv?.invoiceNumber || `INV-${po.poNumber}` : po.poNumber,
      poNumber: po.poNumber,
      buyerName: po.buyerOrg.tradeName || po.buyerOrg.legalName,
      buyerBin: po.buyerOrg.binVatNumber,
      supplierName: po.supplierOrg.tradeName || po.supplierOrg.legalName,
      supplierBin: po.supplierOrg.binVatNumber,
      incoterms: po.incoterms,
      deliveryAddress: `${po.deliveryAddress}, ${po.deliveryCity}`,
      subtotal: Number(po.subtotal),
      shippingCost: Number(po.shippingCost),
      vatAmount: Number(po.vatAmount),
      totalAmount: Number(po.escrowAmount),
      status: po.status,
      lines: po.lineItems.map((l) => ({
        itemName: l.itemName, quantity: l.quantity, unitOfMeasure: l.unitOfMeasure,
        unitPrice: Number(l.unitPrice), lineTotal: Number(l.lineTotal),
      })),
    });
  }
}
