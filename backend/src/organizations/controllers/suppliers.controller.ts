import { Controller, Get, Param, Query } from '@nestjs/common';
import { QuerySuppliersDto } from '../dto/bank-and-query.dto.js';
import { OrganizationsService } from '../services/organizations.service.js';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get()
  listSuppliers(@Query() query: QuerySuppliersDto) {
    return this.organizationsService.searchSuppliers(query);
  }

  @Get(':slug')
  getSupplier(@Param('slug') slug: string) {
    return this.organizationsService.getSupplierBySlug(slug);
  }
}
