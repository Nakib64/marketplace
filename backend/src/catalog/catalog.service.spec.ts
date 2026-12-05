import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { Incoterms, OrgType, ProductAngleTag } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CatalogMutationSubService } from './services/catalog-mutation-sub.service.js';
import { CatalogQuerySubService } from './services/catalog-query-sub.service.js';
import { CatalogService } from './services/catalog.service.js';
import { calculateTierBreakdown, normalizeAndValidateTiers } from './utils/tier-pricing.util.js';

describe('CatalogModule & Tier Pricing', () => {
  let service: CatalogService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      organization: { findUnique: vi.fn() },
      catalogProduct: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        findMany: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        count: vi.fn(),
      },
      productImage: { deleteMany: vi.fn() },
      priceTier: { deleteMany: vi.fn() },
      runWithRlsContext: vi.fn(async (_ctx, fn) => fn(prismaMock)),
    };

    const querySub = new CatalogQuerySubService(prismaMock);
    const mutationSub = new CatalogMutationSubService(prismaMock);
    service = new CatalogService(querySub, mutationSub);
  });

  it('rejects overlapping price tiers or mismatched first tier MOQ', () => {
    expect(() =>
      normalizeAndValidateTiers(500, [{ minQty: 100, maxQty: 1000, unitPrice: 48 }]),
    ).toThrow(BadRequestException);

    expect(() =>
      normalizeAndValidateTiers(500, [
        { minQty: 500, maxQty: 2000, unitPrice: 54 },
        { minQty: 1500, maxQty: null, unitPrice: 44 },
      ]),
    ).toThrow(BadRequestException);
  });

  it('calculates exact tier unit price, discount %, subtotal, and 30% escrow deposit', () => {
    const tiers = [
      { minQty: 500, maxQty: 1999, unitPrice: 54 },
      { minQty: 2000, maxQty: 4999, unitPrice: 46 },
      { minQty: 5000, maxQty: null, unitPrice: 39 },
    ];
    const calc = calculateTierBreakdown(2500, tiers);
    expect(calc.unitPrice).toBe(46);
    expect(calc.discountPct).toBe(15);
    expect(calc.subtotal).toBe(115000);
    expect(calc.escrowAdvance30).toBe(34500);
  });

  it('prevents BUYER-only organizations from publishing products and rejects duplicate SKUs', async () => {
    prismaMock.organization.findUnique.mockResolvedValueOnce({ id: 'org-buyer', type: OrgType.BUYER });
    const baseDto = {
      categoryId: 'cat-1',
      sku: 'PKG-500',
      title: 'Export Carton',
      materialOrSpec: '350 GSM Kraft',
      shortSummary: 'Moisture-sealed shipping carton.',
      moq: 500,
      incoterms: Incoterms.EXW,
      images: [{ imageUrl: '/uploads/products/carton.jpg', angleTag: ProductAngleTag.STUDIO }],
      priceTiers: [{ minQty: 500, maxQty: null, unitPrice: 54 }],
    };

    await expect(service.createProduct('u-1', 'org-buyer', baseDto)).rejects.toThrow(ForbiddenException);

    prismaMock.organization.findUnique.mockResolvedValueOnce({ id: 'org-sup', type: OrgType.SUPPLIER });
    prismaMock.catalogProduct.findUnique.mockResolvedValueOnce({ id: 'existing-sku' });
    await expect(service.createProduct('u-1', 'org-sup', baseDto)).rejects.toThrow(ConflictException);
  });

  it('enforces organization ownership on product edits and deletions', async () => {
    prismaMock.catalogProduct.findUnique.mockResolvedValueOnce({
      id: 'prod-1',
      organizationId: 'org-other',
      moq: 100,
      priceTiers: [{ minQty: 100, maxQty: null, unitPrice: 20 }],
    });
    await expect(
      service.updateProduct('u-1', 'org-mine', 'prod-1', { title: 'Tampered' }),
    ).rejects.toThrow(ForbiddenException);

    prismaMock.catalogProduct.findUnique.mockResolvedValueOnce({ id: 'prod-1', organizationId: 'org-other' });
    await expect(service.deleteProduct('u-1', 'org-mine', 'prod-1')).rejects.toThrow(ForbiddenException);
  });
});
