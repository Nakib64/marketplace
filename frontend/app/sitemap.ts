import { MetadataRoute } from 'next';
import { BRAND } from '@/lib/brand';

const siteUrl = BRAND.siteUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: `${siteUrl}`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${siteUrl}/escrow`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/login`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${siteUrl}/register`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];
}
