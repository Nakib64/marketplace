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
import { CurrentOrg, OrgRoles } from '../../organizations/decorators/org-roles.decorator.js';
import { OrgMemberGuard } from '../../organizations/guards/org-member.guard.js';
import { CreateProductDto, UpdateProductDto } from '../dto/upsert-product.dto.js';
import { CatalogService } from '../services/catalog.service.js';

@Controller('supplier/products')
@UseGuards(OrgMemberGuard)
@OrgRoles(OrgRole.ORG_OWNER, OrgRole.SALES_MANAGER)
export class SupplierCatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  listMine(@CurrentOrg('organizationId') orgId: string) {
    return this.catalogService.listOrganizationProducts(orgId);
  }

  @Post()
  create(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Body() dto: CreateProductDto,
  ) {
    return this.catalogService.createProduct(userId, orgId, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Param('id') productId: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.catalogService.updateProduct(userId, orgId, productId, dto);
  }

  @Delete(':id')
  remove(
    @CurrentUser('id') userId: string,
    @CurrentOrg('organizationId') orgId: string,
    @Param('id') productId: string,
  ) {
    return this.catalogService.deleteProduct(userId, orgId, productId);
  }
}
