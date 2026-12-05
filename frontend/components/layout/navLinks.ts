export interface NavItem {
  href: string;
  label: string;
}

export const PUBLIC_NAV: NavItem[] = [
  { href: '/catalog', label: 'Catalog' },
  { href: '/collections', label: 'Collections' },
  { href: '/suppliers', label: 'Suppliers' },
  { href: '/rfqs', label: 'Open RFQs' },
  { href: '/escrow', label: 'Escrow' },
];

export const CLIENT_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/rfqs', label: 'RFQs' },
  { href: '/catalog', label: 'Catalog' },
  { href: '/collections', label: 'Collections' },
  { href: '/rfqs', label: 'Open RFQs' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/escrow', label: 'Escrow' },
];

export const VENDOR_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/catalog', label: 'Catalog' },
  { href: '/rfqs', label: 'Open RFQs' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/dashboard/messages', label: 'Messages' },
  { href: '/dashboard/wallet', label: 'Wallet' },
];
