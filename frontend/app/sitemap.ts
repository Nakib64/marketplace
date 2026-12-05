import { MetadataRoute } from 'next';
import { suppliersApi } from '@/features/organizations/api/suppliersApi';
import { productsApi } from '@/features/products/api/productsApi';
import { rfqsApi } from '@/features/rfqs/api/rfqsApi';
import { BRAND } from '@/lib/brand';

const siteUrl = BRAND.siteUrl;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/catalog`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/collections`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/suppliers`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/rfqs`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${siteUrl}/escrow`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${siteUrl}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await productsApi.search({ limit: 100 });
    productRoutes = (res?.items || []).map((p) => ({
      url: `${siteUrl}/catalog/${p.slug}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    }));
  } catch {
    // Graceful fallback during offline build
  }

  let supplierRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await suppliersApi.search({});
    supplierRoutes = (res?.items || []).map((s) => ({
      url: `${siteUrl}/suppliers/${s.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));
  } catch {
    // Graceful fallback during offline build
  }

  let rfqRoutes: MetadataRoute.Sitemap = [];
  try {
    const res = await rfqsApi.searchPublic({ limit: 50 });
    rfqRoutes = (res?.items || []).map((r) => ({
      url: `${siteUrl}/rfqs/${r.slug || r.id}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    }));
  } catch {
    // Graceful fallback during offline build
  }

  return [...staticRoutes, ...productRoutes, ...supplierRoutes, ...rfqRoutes];
}
