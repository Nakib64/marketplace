import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { CreateKybDocumentDto } from '../dto/create-kyb-document.dto.js';
import { KybService } from '../services/kyb.service.js';

@Controller('kyb')
@UseGuards(OrgMemberGuard)
export class KybController {
  constructor(private readonly kybService: KybService) {}

  @Get('my-documents')
  listMyDocuments(@CurrentOrg('organizationId') orgId: string) {
    return this.kybService.listMyDocuments(orgId);
  }

  @Post('documents')
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER, OrgRole.SALES_MANAGER)
  submitDocument(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Body() dto: CreateKybDocumentDto,
  ) {
    return this.kybService.submitDocument(userId, orgId, dto);
  }

  @Delete('documents/:id')
  @OrgRoles(OrgRole.ORG_OWNER)
  deleteDocument(
    @CurrentOrg('organizationId') orgId: string,
    @Param('id') documentId: string,
  ) {
    return this.kybService.deleteDocument(orgId, documentId);
  }
}
