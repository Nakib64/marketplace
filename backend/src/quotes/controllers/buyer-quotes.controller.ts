import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { RequestRevisionDto, UpdateQuoteStatusDto } from '../dto/submit-quote.dto.js';
import { QuotesService } from '../services/quotes.service.js';

@Controller('buyer/rfqs/:rfqId')
@UseGuards(OrgMemberGuard)
@OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER, OrgRole.FINANCE_APPROVER)
export class BuyerQuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get('compare')
  compare(
    @CurrentOrg('organizationId') buyerOrgId: string,
    @Param('rfqId') rfqId: string,
  ) {
    return this.quotesService.getComparisonMatrix(buyerOrgId, rfqId);
  }

  @Post('quotes/:quoteId/request-revision')
  requestRevision(
    @CurrentOrg('organizationId') buyerOrgId: string,
    @Param('rfqId') rfqId: string,
    @Param('quoteId') quoteId: string,
    @Body() dto: RequestRevisionDto,
  ) {
    return this.quotesService.requestRevision(buyerOrgId, rfqId, quoteId, dto.revisionReason);
  }

  @Patch('quotes/:quoteId/status')
  updateStatus(
    @CurrentOrg('organizationId') buyerOrgId: string,
    @Param('rfqId') rfqId: string,
    @Param('quoteId') quoteId: string,
    @Body() dto: UpdateQuoteStatusDto,
  ) {
    return this.quotesService.updateQuoteStatus(buyerOrgId, rfqId, quoteId, dto.status);
  }
}
