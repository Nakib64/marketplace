import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import type { Response } from 'express';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { CreateKybDocumentDto } from '../dto/create-kyb-document.dto.js';
import { KybService } from '../services/kyb.service.js';

@Controller('kyb')
export class KybController {
  constructor(private readonly kybService: KybService) {}

  @Get('my-documents')
  @UseGuards(OrgMemberGuard)
  listMyDocuments(@CurrentOrg('organizationId') orgId: string) {
    return this.kybService.listMyDocuments(orgId);
  }

  @Post('documents')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER, OrgRole.SALES_MANAGER)
  submitDocument(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Body() dto: CreateKybDocumentDto,
  ) {
    return this.kybService.submitDocument(userId, orgId, dto);
  }

  @Get('documents/:id/file')
  async downloadDocumentFile(
    @CurrentUser() actor: { id: string; userType?: 'USER' | 'ADMIN' },
    @Param('id') documentId: string,
    @Res() res: Response,
  ) {
    const file = await this.kybService.getAuthorizedDocumentFile(actor, documentId);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('Content-Disposition', `inline; filename="${file.filename}"`);
    return res.sendFile(file.absolutePath);
  }

  @Delete('documents/:id')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER)
  deleteDocument(
    @CurrentOrg('organizationId') orgId: string,
    @Param('id') documentId: string,
  ) {
    return this.kybService.deleteDocument(orgId, documentId);
  }
}
