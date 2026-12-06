export interface NavItem {
  href: string;
  label: string;
}

export const PUBLIC_NAV: NavItem[] = [
  { href: '/dashboard/catalog', label: 'Catalog' },
  { href: '/dashboard/collections', label: 'Collections' },
  { href: '/dashboard/suppliers', label: 'Suppliers' },
  { href: '/dashboard/open-rfqs', label: 'Open RFQs' },
  { href: '/escrow', label: 'Escrow' },
];

export const CLIENT_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/rfqs', label: 'My RFQs' },
  { href: '/dashboard/catalog', label: 'Catalog' },
  { href: '/dashboard/collections', label: 'Collections' },
  { href: '/dashboard/suppliers', label: 'Suppliers' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/escrow', label: 'Escrow' },
];

export const VENDOR_NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/catalog', label: 'Catalog' },
  { href: '/dashboard/catalog/manage', label: 'My SKUs' },
  { href: '/dashboard/open-rfqs', label: 'Open RFQs' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/dashboard/messages', label: 'Messages' },
  { href: '/dashboard/wallet', label: 'Wallet' },
];
