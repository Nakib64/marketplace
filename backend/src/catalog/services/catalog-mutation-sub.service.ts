import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrgType, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateProductDto, UpdateProductDto } from '../dto/upsert-product.dto.js';
import { generateUniqueProductSlug } from '../utils/catalog-query.util.js';
import { normalizeAndValidateTiers } from '../utils/tier-pricing.util.js';
import { enforceOrgSkuQuota } from '../../subscriptions/utils/subscription-quota.util.js';

@Injectable()
export class CatalogMutationSubService {
  constructor(private readonly prisma: PrismaService) {}

  async listOrganizationProducts(organizationId: string) {
    return this.prisma.catalogProduct.findMany({
      where: { organizationId },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { order: 'asc' } },
        priceTiers: { orderBy: { minQty: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createProduct(userId: string, organizationId: string, dto: CreateProductDto) {
    const tiers = normalizeAndValidateTiers(dto.moq, dto.priceTiers);
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const org = await tx.organization.findUnique({ where: { id: organizationId }, select: { id: true, type: true } });
      if (!org) throw new NotFoundException('Organization not found.');
      if (org.type === OrgType.BUYER) {
        throw new ForbiddenException('Only Supplier or Hybrid organizations can publish catalog products.');
      }
      const dup = await tx.catalogProduct.findUnique({ where: { organizationId_sku: { organizationId, sku: dto.sku.trim() } } });
      if (dup) throw new ConflictException(`SKU "${dto.sku}" already exists in this organization.`);
      if (dto.isActive ?? true) {
        await enforceOrgSkuQuota(tx, organizationId);
      }

      const slug = await generateUniqueProductSlug(tx, dto.title);
      return tx.catalogProduct.create({
        data: {
          organizationId, categoryId: dto.categoryId, subCategoryId: dto.subCategoryId || null, slug,
          sku: dto.sku.trim(), title: dto.title.trim(), materialOrSpec: dto.materialOrSpec.trim(),
          shortSummary: dto.shortSummary.trim(), specifications: (dto.specifications || {}) as Prisma.InputJsonValue,
          unitOfMeasure: dto.unitOfMeasure || 'pcs', moq: dto.moq, sampleAvailable: Boolean(dto.sampleAvailable),
          samplePrice: dto.samplePrice ?? null, leadTimeDays: dto.leadTimeDays ?? 7, incoterms: dto.incoterms,
          specSheetUrl: dto.specSheetUrl, isFeatured: Boolean(dto.isFeatured), isActive: dto.isActive ?? true,
          images: { create: dto.images.map((img, idx) => ({ ...img, order: img.order ?? idx })) },
          priceTiers: { create: tiers },
        },
        include: { images: { orderBy: { order: 'asc' } }, priceTiers: { orderBy: { minQty: 'asc' } } },
      });
    });
  }

  async updateProduct(userId: string, organizationId: string, productId: string, dto: UpdateProductDto) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const existing = await tx.catalogProduct.findUnique({ where: { id: productId }, include: { priceTiers: true } });
      if (!existing || existing.organizationId !== organizationId) {
        throw new ForbiddenException('Not authorized to modify this catalog product.');
      }
      const nextMoq = dto.moq ?? existing.moq;
      const tiersInput = dto.priceTiers || existing.priceTiers.map((t) => ({ minQty: t.minQty, maxQty: t.maxQty, unitPrice: Number(t.unitPrice) }));
      const validatedTiers = normalizeAndValidateTiers(nextMoq, tiersInput);

      if (dto.images) await tx.productImage.deleteMany({ where: { productId } });
      if (dto.priceTiers) await tx.priceTier.deleteMany({ where: { productId } });

      const { images, priceTiers, specifications, ...scalars } = dto;
      return tx.catalogProduct.update({
        where: { id: productId },
        data: {
          ...scalars,
          ...(specifications !== undefined ? { specifications: specifications as Prisma.InputJsonValue } : {}),
          ...(images ? { images: { create: images.map((img, i) => ({ ...img, order: img.order ?? i })) } } : {}),
          ...(priceTiers ? { priceTiers: { create: validatedTiers } } : {}),
        },
        include: { images: { orderBy: { order: 'asc' } }, priceTiers: { orderBy: { minQty: 'asc' } } },
      });
    });
  }

  async deleteProduct(userId: string, organizationId: string, productId: string) {
    return this.prisma.runWithRlsContext({ userId }, async (tx) => {
      const existing = await tx.catalogProduct.findUnique({ where: { id: productId } });
      if (!existing || existing.organizationId !== organizationId) {
        throw new ForbiddenException('Not authorized to delete this catalog product.');
      }
      await tx.catalogProduct.delete({ where: { id: productId } });
      return { deleted: true, id: productId };
    });
  }
}
