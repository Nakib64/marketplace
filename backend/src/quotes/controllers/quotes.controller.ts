import { Body, Controller, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import type { Response } from 'express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { SubmitQuoteDto } from '../dto/submit-quote.dto.js';
import { QuotesService } from '../services/quotes.service.js';
import { buildProformaInvoicePdf } from '../utils/proforma-pdf.util.js';

@Controller('quotes')
@UseGuards(OrgMemberGuard)
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
  submit(
    @CurrentOrg('organizationId') supplierOrgId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: SubmitQuoteDto,
  ) {
    return this.quotesService.submitQuote(supplierOrgId, userId, dto);
  }

  @Get('mine')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
  listMine(@CurrentOrg('organizationId') supplierOrgId: string) {
    return this.quotesService.listSupplierQuotes(supplierOrgId);
  }

  @Get('rfq/:rfqId/my')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
  getMyQuoteForRfq(
    @Param('rfqId') rfqId: string,
    @CurrentOrg('organizationId') supplierOrgId: string,
  ) {
    return this.quotesService.getSupplierQuoteForRfq(rfqId, supplierOrgId);
  }

  @Get(':id/proforma-pdf')
  async downloadProformaPdf(
    @Param('id') quoteId: string,
    @CurrentOrg('organizationId') viewerOrgId: string,
    @Res() res: Response,
  ) {
    const data = await this.quotesService.getAuthorizedQuoteForPdf(quoteId, viewerOrgId);
    const pdf = buildProformaInvoicePdf(data);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${data.proformaNumber}.pdf"`);
    res.send(pdf);
  }
}
