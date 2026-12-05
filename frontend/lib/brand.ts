export const BRAND = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || 'MERIDIAN',
  legalName: process.env.NEXT_PUBLIC_BRAND_LEGAL_NAME || 'Meridian Procurement Ltd.',
  tagline: 'Verified B2B Sourcing & Protected Procurement',
  description:
    'European-grade B2B product procurement marketplace connecting verified manufacturers and corporate buyers with tiered MOQ pricing, escrow-backed Purchase Orders, and GRN inspection.',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://meridian.example.com',
  supportEmail: 'procurement@meridian.example.com',
} as const;
