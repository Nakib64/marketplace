import { Body, Controller, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import type { Response } from 'express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { CreateDirectOrderDto, CreateOrderFromQuoteDto } from '../dto/create-order.dto.js';
import { CreateShipmentDto, SubmitDepositProofDto, SubmitGrnDto } from '../dto/order-fulfillment.dto.js';
import { OrdersService } from '../services/orders.service.js';

@Controller('orders')
@UseGuards(OrgMemberGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  listOrders(@CurrentOrg('organizationId') orgId: string) {
    return this.ordersService.listOrders(orgId);
  }

  @Get('approvals')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER)
  listApprovals(@CurrentOrg('organizationId') buyerOrgId: string) {
    return this.ordersService.listPendingApprovals(buyerOrgId);
  }

  @Get('escrow-bank')
  getEscrowBankCoordinates() {
    return {
      bankName: process.env.COMPANY_ESCROW_BANK_NAME || 'BRAC Bank PLC',
      branch: process.env.COMPANY_ESCROW_BRANCH || 'Gulshan Corporate Branch, Dhaka',
      accountName: process.env.COMPANY_ESCROW_ACCOUNT_NAME || 'Meridian Procurement Escrow Trust',
      accountNumber: process.env.COMPANY_ESCROW_ACCOUNT_NO || '2051200489101',
      routingNumber: process.env.COMPANY_ESCROW_ROUTING_NO || '060261729',
    };
  }

  @Get(':id')
  getDetail(@CurrentOrg('organizationId') orgId: string, @Param('id') poId: string) {
    return this.ordersService.getOrderDetail(orgId, poId);
  }

  @Post('from-quote')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER)
  createFromQuote(@CurrentOrg('organizationId') orgId: string, @CurrentUser('id') userId: string, @Body() dto: CreateOrderFromQuoteDto) {
    return this.ordersService.createFromQuote(orgId, userId, dto);
  }

  @Post('direct')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER)
  createDirect(@CurrentOrg('organizationId') orgId: string, @CurrentUser('id') userId: string, @Body() dto: CreateDirectOrderDto) {
    return this.ordersService.createDirectOrder(orgId, userId, dto);
  }

  @Post(':id/approve')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER)
  approve(@CurrentOrg('organizationId') orgId: string, @CurrentUser('id') userId: string, @Param('id') poId: string) {
    return this.ordersService.approveInternalOrder(orgId, userId, poId);
  }

  @Post(':id/pay/sslcommerz')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER, OrgRole.FINANCE_APPROVER)
  initiateSslCommerz(@CurrentOrg('organizationId') orgId: string, @CurrentUser('email') email: string, @Param('id') poId: string) {
    return this.ordersService.initiateSslCommerz(orgId, email, poId);
  }

  @Post(':id/deposit-proof')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER, OrgRole.FINANCE_APPROVER)
  submitProof(@CurrentOrg('organizationId') orgId: string, @CurrentUser('id') userId: string, @Param('id') poId: string, @Body() dto: SubmitDepositProofDto) {
    return this.ordersService.submitDepositProof(orgId, userId, poId, dto);
  }

  @Post(':id/production')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
  startProduction(@CurrentOrg('organizationId') orgId: string, @Param('id') poId: string) {
    return this.ordersService.startProduction(orgId, poId);
  }

  @Post(':id/shipments')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
  logShipment(@CurrentOrg('organizationId') orgId: string, @Param('id') poId: string, @Body() dto: CreateShipmentDto) {
    return this.ordersService.logShipment(orgId, poId, dto);
  }

  @Post(':id/grn')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER)
  submitGrn(@CurrentOrg('organizationId') orgId: string, @CurrentUser('id') userId: string, @Param('id') poId: string, @Body() dto: SubmitGrnDto) {
    return this.ordersService.submitGrn(orgId, userId, poId, dto);
  }

  @Get(':id/po-pdf')
  async downloadPo(@CurrentOrg('organizationId') orgId: string, @Param('id') poId: string, @Res() res: Response) {
    const pdf = await this.ordersService.generateDocumentPdf(orgId, poId, 'PO');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="PO-${poId.slice(0, 8)}.pdf"`);
    res.send(pdf);
  }

  @Get(':id/invoice-pdf')
  async downloadInvoice(@CurrentOrg('organizationId') orgId: string, @Param('id') poId: string, @Res() res: Response) {
    const pdf = await this.ordersService.generateDocumentPdf(orgId, poId, 'INVOICE');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="INV-${poId.slice(0, 8)}.pdf"`);
    res.send(pdf);
  }
}
