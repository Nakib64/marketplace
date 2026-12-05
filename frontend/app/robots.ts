import { MetadataRoute } from 'next';
import { BRAND } from '@/lib/brand';

const siteUrl = BRAND.siteUrl;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/catalog',
          '/catalog/*',
          '/collections',
          '/suppliers',
          '/suppliers/*',
          '/rfqs',
          '/rfqs/*',
          '/escrow',
          '/login',
          '/register',
        ],
        disallow: ['/dashboard', '/dashboard/*', '/api/*'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
