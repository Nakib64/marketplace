import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../../auth/decorators/current-user.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { AdminCatalogService } from './admin-catalog.service.js';

@Roles(Role.ADMIN)
@Controller('admin/catalog')
export class AdminCatalogController {
  constructor(private readonly catalogService: AdminCatalogService) {}

  @Get('products')
  listProducts(@Query('q') q?: string, @Query('activeOnly') activeOnly?: string) {
    const parsed = activeOnly === 'true' ? true : activeOnly === 'false' ? false : undefined;
    return this.catalogService.listCatalogProducts(q, parsed);
  }

  @Patch('products/:id/toggle')
  toggleProduct(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() body: { isActive: boolean; reason?: string },
  ) {
    return this.catalogService.toggleProductActive(adminId, id, Boolean(body.isActive), body.reason);
  }

  @Get('rfqs')
  listRfqs(@Query('flaggedOnly') flaggedOnly?: string) {
    return this.catalogService.listRfqsAndFlaggedQuotes(flaggedOnly === 'true');
  }

  @Patch('rfqs/:id/flag')
  flagRfq(
    @CurrentUser('id') adminId: string,
    @Param('id') id: string,
    @Body() body: { isFlagged: boolean; reason?: string },
  ) {
    return this.catalogService.setRfqFlag(adminId, id, Boolean(body.isFlagged), body.reason);
  }
}
