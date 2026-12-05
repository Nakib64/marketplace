import { Controller, Get, Param, Query } from '@nestjs/common';
import { Public } from '../../auth/decorators/public.decorator.js';
import { QuerySuppliersDto } from '../dto/bank-and-query.dto.js';
import { OrganizationsService } from '../services/organizations.service.js';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Public()
  @Get()
  listSuppliers(@Query() query: QuerySuppliersDto) {
    return this.organizationsService.searchSuppliers(query);
  }

  @Public()
  @Get(':slug')
  getSupplier(@Param('slug') slug: string) {
    return this.organizationsService.getSupplierBySlug(slug);
  }
}
