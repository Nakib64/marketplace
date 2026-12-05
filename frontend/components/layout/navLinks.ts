export interface NavItem {
  href: string;
  label: string;
}

export const PUBLIC_NAV: NavItem[] = [
  { href: '/products', label: 'Catalog' },
  { href: '/#categories', label: 'Collections' },
  { href: '/suppliers', label: 'Suppliers' },
  { href: '/rfqs', label: 'Open RFQs' },
  { href: '/#workflow', label: 'Escrow Flow' },
];

export const CLIENT_NAV: NavItem[] = [
  { href: '/buyer/rfqs', label: 'Buyer RFQs' },
  { href: '/products', label: 'Catalog' },
  { href: '/rfqs', label: 'Open RFQs' },
  { href: '/suppliers', label: 'Suppliers' },
  { href: '/contracts', label: 'Orders' },
  { href: '/wallet', label: 'Escrow' },
];

export const VENDOR_NAV: NavItem[] = [
  { href: '/freelancer/dashboard', label: 'Studio' },
  { href: '/supplier/products', label: 'Catalog SKUs' },
  { href: '/rfqs', label: 'Open RFQs' },
  { href: '/contracts', label: 'Orders' },
  { href: '/messages', label: 'Messages' },
  { href: '/wallet', label: 'Payouts' },
];
