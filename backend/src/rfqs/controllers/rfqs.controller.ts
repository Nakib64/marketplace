import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Public } from '../../auth/decorators/public.decorator.js';
import { CurrentOrg } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { CreateClarificationDto } from '../dto/rfq-line-item.dto.js';
import { SearchRfqsDto } from '../dto/search-rfqs.dto.js';
import { RfqsService } from '../services/rfqs.service.js';

@Controller('rfqs')
export class RfqsController {
  constructor(private readonly rfqsService: RfqsService) {}

  @Public()
  @Get()
  search(@Query() query: SearchRfqsDto) {
    return this.rfqsService.searchPublicRfqs(query);
  }

  @Public()
  @Get(':slugOrId')
  getDetail(@Param('slugOrId') slugOrId: string, @Query('orgId') viewerOrgId?: string) {
    return this.rfqsService.getRfqDetail(slugOrId, viewerOrgId);
  }

  @Post(':id/clarifications')
  @UseGuards(OrgMemberGuard)
  askClarification(
    @Param('id') rfqId: string,
    @CurrentOrg('organizationId') orgId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateClarificationDto,
  ) {
    return this.rfqsService.askClarification(rfqId, orgId, userId, dto);
  }
}
