import { KybStatus, Prisma } from '@prisma/client';
import { QueryProductsDto } from '../dto/query-products.dto.js';

export const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true } },
  subCategory: { select: { id: true, name: true, slug: true } },
  organization: {
    select: {
      id: true,
      slug: true,
      legalName: true,
      tradeName: true,
      kybStatus: true,
      city: true,
      onTimeDeliveryRate: true,
      rating: true,
    },
  },
  images: { orderBy: { order: 'asc' } },
  priceTiers: { orderBy: { minQty: 'asc' } },
} satisfies Prisma.CatalogProductInclude;

export function buildProductWhereClause(query: QueryProductsDto): Prisma.CatalogProductWhereInput {
  return {
    isActive: true,
    ...(query.featured !== undefined ? { isFeatured: query.featured } : {}),
    ...(query.sampleAvailable !== undefined ? { sampleAvailable: query.sampleAvailable } : {}),
    ...(query.incoterms ? { incoterms: query.incoterms } : {}),
    ...(query.maxMoq ? { moq: { lte: query.maxMoq } } : {}),
    ...(query.verifiedOnly ? { organization: { kybStatus: KybStatus.VERIFIED } } : {}),
    ...(query.category ? { OR: [{ categoryId: query.category }, { category: { slug: query.category } }] } : {}),
    ...(query.subCategory ? { OR: [{ subCategoryId: query.subCategory }, { subCategory: { slug: query.subCategory } }] } : {}),
    ...(query.minPrice !== undefined || query.maxPrice !== undefined
      ? { priceTiers: { some: { unitPrice: { ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}), ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}) } } } }
      : {}),
    ...(query.q
      ? {
          AND: [{
            OR: [
              { title: { contains: query.q, mode: 'insensitive' } },
              { sku: { contains: query.q, mode: 'insensitive' } },
              { materialOrSpec: { contains: query.q, mode: 'insensitive' } },
              { shortSummary: { contains: query.q, mode: 'insensitive' } },
            ],
          }],
        }
      : {}),
  };
}

export async function generateUniqueProductSlug(tx: Prisma.TransactionClient, title: string): Promise<string> {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'sku';
  let candidate = base;
  let i = 1;
  while (await tx.catalogProduct.findUnique({ where: { slug: candidate } })) {
    candidate = `${base}-${i++}`;
  }
  return candidate;
}
