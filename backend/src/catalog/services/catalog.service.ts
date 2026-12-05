import { Injectable } from '@nestjs/common';
import { QueryProductsDto } from '../dto/query-products.dto.js';
import { CreateProductDto, UpdateProductDto } from '../dto/upsert-product.dto.js';
import { CatalogMutationSubService } from './catalog-mutation-sub.service.js';
import { CatalogQuerySubService } from './catalog-query-sub.service.js';

@Injectable()
export class CatalogService {
  constructor(
    private readonly querySub: CatalogQuerySubService,
    private readonly mutationSub: CatalogMutationSubService,
  ) {}

  searchProducts = (query: QueryProductsDto) => this.querySub.searchProducts(query);
  getProductBySlug = (slug: string) => this.querySub.getProductBySlug(slug);
  listOrganizationProducts = (organizationId: string) =>
    this.mutationSub.listOrganizationProducts(organizationId);
  createProduct = (userId: string, organizationId: string, dto: CreateProductDto) =>
    this.mutationSub.createProduct(userId, organizationId, dto);
  updateProduct = (
    userId: string,
    organizationId: string,
    productId: string,
    dto: UpdateProductDto,
  ) => this.mutationSub.updateProduct(userId, organizationId, productId, dto);
  deleteProduct = (userId: string, organizationId: string, productId: string) =>
    this.mutationSub.deleteProduct(userId, organizationId, productId);
}
