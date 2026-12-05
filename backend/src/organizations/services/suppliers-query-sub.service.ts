import { Injectable, NotFoundException } from '@nestjs/common';
import { KybDocStatus, KybStatus, OrgType, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { QuerySuppliersDto } from '../dto/bank-and-query.dto.js';

const PUBLIC_SUPPLIER_SELECT = {
  id: true,
  slug: true,
  type: true,
  legalName: true,
  tradeName: true,
  kybStatus: true,
  logoUrl: true,
  bannerUrl: true,
  city: true,
  country: true,
  factoryAddress: true,
  annualCapacity: true,
  onTimeDeliveryRate: true,
  rating: true,
  totalOrders: true,
  createdAt: true,
} satisfies Prisma.OrganizationSelect;

@Injectable()
export class SuppliersQuerySubService {
  constructor(private readonly prisma: PrismaService) {}

  async searchSuppliers(query: QuerySuppliersDto) {
    const page = query.page || 1;
    const limit = query.limit || 12;
    const skip = (page - 1) * limit;

    const where: Prisma.OrganizationWhereInput = {
      type: { in: [OrgType.SUPPLIER, OrgType.BOTH] },
      ...(query.kybOnly ? { kybStatus: KybStatus.VERIFIED } : {}),
      ...(query.city ? { city: { contains: query.city, mode: 'insensitive' } } : {}),
      ...(query.q
        ? {
            OR: [
              { legalName: { contains: query.q, mode: 'insensitive' } },
              { tradeName: { contains: query.q, mode: 'insensitive' } },
              { city: { contains: query.q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total, cityRows] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        select: {
          ...PUBLIC_SUPPLIER_SELECT,
          kybDocuments: {
            where: { status: KybDocStatus.VERIFIED },
            select: { id: true, docType: true, title: true },
          },
        },
        orderBy: [{ kybStatus: 'asc' }, { rating: 'desc' }, { totalOrders: 'desc' }],
        skip,
        take: limit,
      }),
      this.prisma.organization.count({ where }),
      this.prisma.organization.findMany({
        where: { type: { in: [OrgType.SUPPLIER, OrgType.BOTH] }, city: { not: null } },
        select: { city: true },
        distinct: ['city'],
        orderBy: { city: 'asc' },
      }),
    ]);

    return {
      items,
      cities: cityRows.map((c) => c.city).filter((c): c is string => Boolean(c)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    };
  }

  async getSupplierBySlug(slug: string) {
    const supplier = await this.prisma.organization.findFirst({
      where: { slug, type: { in: [OrgType.SUPPLIER, OrgType.BOTH] } },
      select: {
        ...PUBLIC_SUPPLIER_SELECT,
        kybDocuments: {
          where: { status: KybDocStatus.VERIFIED },
          select: { id: true, docType: true, title: true, expiresAt: true },
        },
      },
    });
    if (!supplier) throw new NotFoundException('Supplier organization not found.');
    return supplier;
  }
}
