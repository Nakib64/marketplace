import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { OrgRole } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import type { UploadedFilePayload } from '../../upload/interfaces/uploaded-file.interface.js';
import { CreateRfqDto, UpdateRfqStatusDto } from '../dto/create-rfq.dto.js';
import { AnswerClarificationDto } from '../dto/rfq-line-item.dto.js';
import { RfqsService } from '../services/rfqs.service.js';
import { parseBoqCsv } from '../utils/rfq-csv-parser.util.js';

@Controller('buyer/rfqs')
@UseGuards(OrgMemberGuard)
@OrgRoles(OrgRole.ORG_OWNER, OrgRole.PROCUREMENT_OFFICER)
export class BuyerRfqsController {
  constructor(private readonly rfqsService: RfqsService) {}

  @Get()
  listMine(@CurrentOrg('organizationId') buyerOrgId: string) {
    return this.rfqsService.listBuyerRfqs(buyerOrgId);
  }

  @Post()
  create(
    @CurrentOrg('organizationId') buyerOrgId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateRfqDto,
  ) {
    return this.rfqsService.createRfq(buyerOrgId, userId, dto);
  }

  @Post('parse-csv')
  @UseInterceptors(FileInterceptor('file'))
  parseCsv(@UploadedFile() file: UploadedFilePayload) {
    if (!file?.buffer) {
      throw new BadRequestException('Upload a CSV file containing your Bill of Quantities.');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new BadRequestException('BOQ CSV file exceeds maximum 2MB limit.');
    }
    return { lineItems: parseBoqCsv(file.buffer.toString('utf8')) };
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentOrg('organizationId') buyerOrgId: string,
    @Param('id') rfqId: string,
    @Body() dto: UpdateRfqStatusDto,
  ) {
    return this.rfqsService.updateRfqStatus(buyerOrgId, rfqId, dto.status);
  }

  @Patch(':id/clarifications/:cid/answer')
  answerClarification(
    @CurrentOrg('organizationId') buyerOrgId: string,
    @Param('id') rfqId: string,
    @Param('cid') cid: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AnswerClarificationDto,
  ) {
    return this.rfqsService.answerClarification(buyerOrgId, rfqId, cid, userId, dto);
  }
}
