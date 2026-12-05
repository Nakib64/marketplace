import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { OrgRole } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { CurrentOrg, OrgRoles } from '../decorators/org-roles.decorator.js';
import { CreateBankAccountDto } from '../dto/bank-and-query.dto.js';
import { CreateOrganizationDto } from '../dto/create-organization.dto.js';
import { InviteMemberDto, UpdateMemberDto } from '../dto/member.dto.js';
import { UpdateOrganizationDto } from '../dto/update-organization.dto.js';
import { OrgMemberGuard } from '../guards/org-member.guard.js';
import { OrganizationsService } from '../services/organizations.service.js';

@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('mine')
  listMine(@CurrentUser('id') userId: string) {
    return this.organizationsService.getMyOrganizations(userId);
  }

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateOrganizationDto) {
    return this.organizationsService.createOrganization(userId, dto);
  }

  @Post(':id/switch')
  switchActive(@CurrentUser('id') userId: string, @Param('id') organizationId: string) {
    return this.organizationsService.switchActiveOrganization(userId, organizationId);
  }

  @Get('me')
  @UseGuards(OrgMemberGuard)
  getCurrent(@CurrentOrg('organizationId') orgId: string) {
    return this.organizationsService.getOrganizationDetail(orgId);
  }

  @Patch('me')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
  updateCurrent(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Body() dto: UpdateOrganizationDto,
  ) {
    return this.organizationsService.updateOrganization(userId, orgId, dto);
  }

  @Get('me/members')
  @UseGuards(OrgMemberGuard)
  listMembers(@CurrentOrg('organizationId') orgId: string) {
    return this.organizationsService.listMembers(orgId);
  }

  @Post('me/members')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER)
  inviteMember(@CurrentOrg('organizationId') orgId: string, @Body() dto: InviteMemberDto) {
    return this.organizationsService.inviteMember(orgId, dto);
  }

  @Patch('me/members/:memberId')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER)
  updateMember(
    @CurrentOrg('organizationId') orgId: string,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateMemberDto,
  ) {
    return this.organizationsService.updateMember(orgId, memberId, dto);
  }

  @Get('me/bank-accounts')
  @UseGuards(OrgMemberGuard)
  listBankAccounts(@CurrentOrg('organizationId') orgId: string) {
    return this.organizationsService.listBankAccounts(orgId);
  }

  @Post('me/bank-accounts')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER)
  addBankAccount(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Body() dto: CreateBankAccountDto,
  ) {
    return this.organizationsService.addBankAccount(userId, orgId, dto);
  }

  @Patch('me/bank-accounts/:accountId/default')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER)
  setDefaultBankAccount(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Param('accountId') accountId: string,
  ) {
    return this.organizationsService.setDefaultBankAccount(userId, orgId, accountId);
  }

  @Delete('me/bank-accounts/:accountId')
  @UseGuards(OrgMemberGuard)
  @OrgRoles(OrgRole.ORG_OWNER, OrgRole.FINANCE_APPROVER)
  deleteBankAccount(
    @CurrentOrg('organizationId') orgId: string,
    @Param('accountId') accountId: string,
  ) {
    return this.organizationsService.deleteBankAccount(orgId, accountId);
  }
}
