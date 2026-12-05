import { Injectable, NotFoundException } from '@nestjs/common';
import { KybDocStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { QueryProductsDto } from '../dto/query-products.dto.js';
import { buildProductWhereClause, PRODUCT_INCLUDE } from '../utils/catalog-query.util.js';

@Injectable()
export class CatalogQuerySubService {
  constructor(private readonly prisma: PrismaService) {}

  private withDerivedPrices<T extends { priceTiers: Array<{ unitPrice: Prisma.Decimal | number }> }>(
    product: T,
  ) {
    const prices = product.priceTiers.map((t) => Number(t.unitPrice));
    return {
      ...product,
      basePrice: prices.length ? Math.max(...prices) : 0,
      startingPrice: prices.length ? Math.min(...prices) : 0,
    };
  }

  async searchProducts(query: QueryProductsDto) {
    const page = query.page || 1;
    const limit = query.limit || 12;
    const skip = (page - 1) * limit;
    const where = buildProductWhereClause(query);

    const [rows, total] = await Promise.all([
      this.prisma.catalogProduct.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy:
          query.sort === 'newest'
            ? [{ createdAt: 'desc' }]
            : [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.catalogProduct.count({ where }),
    ]);

    const items = rows.map((row) => this.withDerivedPrices(row));
    if (query.sort === 'price_asc') items.sort((a, b) => a.startingPrice - b.startingPrice);
    if (query.sort === 'price_desc') items.sort((a, b) => b.startingPrice - a.startingPrice);

    return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 } };
  }

  async getProductBySlug(slug: string) {
    const product = await this.prisma.catalogProduct.findFirst({
      where: { slug, isActive: true },
      include: {
        ...PRODUCT_INCLUDE,
        organization: {
          select: {
            ...PRODUCT_INCLUDE.organization.select,
            factoryAddress: true,
            annualCapacity: true,
            totalOrders: true,
            kybDocuments: {
              where: { status: KybDocStatus.VERIFIED },
              select: { id: true, docType: true, title: true },
            },
          },
        },
      },
    });
    if (!product) throw new NotFoundException('Product SKU not found.');
    return this.withDerivedPrices(product);
  }
}
