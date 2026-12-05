import { Controller, Get, Param, Query } from '@nestjs/common';
import { Public } from '../../auth/decorators/public.decorator.js';
import { QueryProductsDto } from '../dto/query-products.dto.js';
import { CatalogService } from '../services/catalog.service.js';

@Public()
@Controller('products')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  listProducts(@Query() query: QueryProductsDto) {
    return this.catalogService.searchProducts(query);
  }

  @Get(':slug')
  getProduct(@Param('slug') slug: string) {
    return this.catalogService.getProductBySlug(slug);
  }
}
