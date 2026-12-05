import type { ShowcaseProduct } from '@/features/home/data/b2bShowcaseData';
import type { CatalogProductItem, PriceTierItem } from '../types/product.types';

const FALLBACK_STUDIO_IMAGE =
  'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=900&q=85';

export function resolveMediaUrl(rawUrl?: string | null): string {
  if (!rawUrl) return FALLBACK_STUDIO_IMAGE;
  if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://') || rawUrl.startsWith('data:')) {
    return rawUrl;
  }
  const base = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/$/, '');
  return `${base}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

export function resolveActiveTier(
  tiers: PriceTierItem[],
  qty: number,
  fallbackBasePrice: number
): PriceTierItem {
  if (!tiers.length) {
    return { minQty: 1, maxQty: null, unitPrice: fallbackBasePrice };
  }
  const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
  return (
    sorted.find((t) => qty >= t.minQty && (t.maxQty === null || qty <= t.maxQty)) ||
    [...sorted].reverse().find((t) => qty >= t.minQty) ||
    sorted[0]
  );
}

export function computeTierOrderBreakdown(product: CatalogProductItem, qty: number) {
  const safeQty = Math.max(qty, product.moq);
  const activeTier = resolveActiveTier(product.priceTiers, safeQty, product.basePrice);
  const unitPrice = activeTier.unitPrice;
  const subtotal = Math.round(safeQty * unitPrice * 100) / 100;
  const advanceEscrow = Math.round(subtotal * 0.3 * 100) / 100;
  const balanceOnDelivery = Math.round((subtotal - advanceEscrow) * 100) / 100;
  const savingsPct =
    product.basePrice > 0
      ? Math.max(0, Math.round(((product.basePrice - unitPrice) / product.basePrice) * 100))
      : 0;

  return { safeQty, activeTier, unitPrice, subtotal, advanceEscrow, balanceOnDelivery, savingsPct };
}

export function mapCatalogProductToShowcase(product: CatalogProductItem): ShowcaseProduct {
  const primaryImage =
    product.images.find((img) => img.angleTag === 'STUDIO') || product.images[0];
  const tiers = product.priceTiers.length
    ? product.priceTiers.map((t) => ({ minQty: t.minQty, maxQty: t.maxQty, unitPrice: t.unitPrice }))
    : [{ minQty: product.moq, maxQty: null, unitPrice: product.basePrice }];

  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    title: product.title,
    materialSpec: product.materialOrSpec,
    category: product.category.slug,
    unit: product.unitOfMeasure,
    moq: product.moq,
    basePrice: product.basePrice,
    leadTimeDays: product.leadTimeDays,
    incoterms: product.incoterms,
    supplierName: product.organization.tradeName || product.organization.legalName,
    supplierLocation: product.organization.city || 'Bangladesh',
    kybVerified: product.organization.kybStatus === 'VERIFIED',
    onTimeRate: Math.round(product.organization.onTimeDeliveryRate || 95),
    imageUrl: resolveMediaUrl(primaryImage?.url),
    tiers,
    specs: Object.entries(product.specifications || {}).map(([label, value]) => ({
      label,
      value,
    })),
  };
}
