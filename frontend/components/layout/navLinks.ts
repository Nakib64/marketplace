export interface NavItem {
  href: string;
  label: string;
}

export const PUBLIC_NAV: NavItem[] = [
  { href: '/#catalog', label: 'Catalog' },
  { href: '/#categories', label: 'Collections' },
  { href: '/freelancers', label: 'Suppliers' },
  { href: '/jobs', label: 'Open RFQs' },
  { href: '/#workflow', label: 'Escrow Flow' },
];

export const CLIENT_NAV: NavItem[] = [
  { href: '/client/jobs', label: 'Workspace' },
  { href: '/jobs', label: 'Open RFQs' },
  { href: '/freelancers', label: 'Suppliers' },
  { href: '/contracts', label: 'Orders' },
  { href: '/wallet', label: 'Escrow' },
];

export const VENDOR_NAV: NavItem[] = [
  { href: '/freelancer/dashboard', label: 'Studio' },
  { href: '/jobs', label: 'Open RFQs' },
  { href: '/contracts', label: 'Orders' },
  { href: '/messages', label: 'Messages' },
  { href: '/wallet', label: 'Payouts' },
];
