export type ProductAngleTag = 'STUDIO' | 'DETAIL' | 'PACKAGING' | 'FACTORY';
export type Incoterms = 'EXW' | 'FOB' | 'CIF' | 'DDP';

export interface ProductImageItem {
  id?: string;
  url: string;
  thumbnailUrl?: string | null;
  blurDataUrl?: string | null;
  angleTag: ProductAngleTag;
  altText?: string | null;
  sortOrder: number;
}

export interface PriceTierItem {
  id?: string;
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
}

export interface CatalogOrganizationSummary {
  id: string;
  slug: string;
  legalName: string;
  tradeName: string | null;
  kybStatus: string;
  city: string | null;
  onTimeDeliveryRate: number;
  rating: number;
  factoryAddress?: string | null;
  annualCapacity?: string | null;
  totalOrders?: number;
  kybDocuments?: Array<{ id: string; docType: string; title: string; status: string }>;
}

export interface CatalogCategorySummary {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  headline?: string | null;
  imageUrl?: string | null;
  specs?: string[];
  displayOrder?: number;
  startingPriceUsd?: number | null;
  unit?: string;
  minMoq?: number;
  subCategories?: Array<{ id: string; name: string; slug: string }>;
  _count?: { catalogProducts?: number; products?: number; rfqs?: number };
}

export interface CatalogProductItem {
  id: string;
  slug: string;
  sku: string;
  title: string;
  materialOrSpec: string;
  shortSummary: string;
  specifications: Record<string, string>;
  unitOfMeasure: string;
  moq: number;
  sampleAvailable: boolean;
  samplePrice: number | null;
  leadTimeDays: number;
  incoterms: Incoterms;
  specSheetUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  basePrice: number;
  startingPrice: number;
  category: { id: string; name: string; slug: string };
  subCategory?: { id: string; name: string; slug: string } | null;
  organization: CatalogOrganizationSummary;
  images: ProductImageItem[];
  priceTiers: PriceTierItem[];
}

export interface ProductSearchParams {
  q?: string;
  category?: string;
  subCategory?: string;
  maxMoq?: number;
  minPrice?: number;
  maxPrice?: number;
  sampleAvailable?: boolean;
  verifiedOnly?: boolean;
  featured?: boolean;
  incoterms?: Incoterms;
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'newest';
  page?: number;
  limit?: number;
}

export interface ProductSearchResponse {
  items: CatalogProductItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface UploadedProductImageResult {
  url: string;
  filename: string;
  size: number;
  mimetype: string;
  folder: 'products';
  thumbnailUrl?: string;
  blurDataUrl?: string;
}

export interface UpsertProductPayload {
  title: string;
  sku: string;
  categoryId: string;
  subCategoryId?: string;
  materialOrSpec: string;
  shortSummary: string;
  specifications?: Record<string, string>;
  unitOfMeasure: string;
  moq: number;
  sampleAvailable?: boolean;
  samplePrice?: number;
  leadTimeDays: number;
  incoterms: Incoterms;
  specSheetUrl?: string;
  isFeatured?: boolean;
  images: Array<Omit<ProductImageItem, 'id'>>;
  priceTiers: Array<Omit<PriceTierItem, 'id'>>;
}
