'use client';

import React from 'react';
import Link from 'next/link';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';

const FOOTER_COLUMNS = [
  {
    title: 'Procurement',
    links: [
      { label: 'Catalog', href: '/dashboard/catalog' },
      { label: 'Collections', href: '/dashboard/collections' },
      { label: 'Suppliers', href: '/dashboard/suppliers' },
      { label: 'Open RFQs', href: '/dashboard/open-rfqs' },
    ],
  },
  {
    title: 'Escrow & Compliance',
    links: [
      { label: 'Escrow Architecture', href: '/escrow' },
      { label: 'GRN Inspection Protocol', href: '/escrow' },
      { label: 'Wallet (USD)', href: '/dashboard/wallet' },
    ],
  },
  {
    title: 'Settlement Rails',
    links: [
      { label: 'Bank Accounts & Wire Transfer', href: '/dashboard/settings/bank-accounts' },
      { label: 'Orders & Stripe Checkout', href: '/dashboard/orders' },
      { label: 'Sign In to Desk', href: '/login' },
    ],
  },
];

export const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-surface text-on-dark-surface border-t border-dark-outline pb-16 md:pb-0">
      <div className="max-w-[1360px] mx-auto px-5 lg:px-10 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-dark-outline">
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="inline-flex items-center gap-3">
              <BrandThemeLogo className="w-7 h-7" inverted />
              <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface">
                {BRAND.name}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-dark-muted max-w-xs">
              Escrow-protected global B2B wholesale infrastructure connecting KYB-verified
              manufacturers and institutional buyers in USD.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="flex flex-col gap-3">
                <h3 className="font-label text-label-sm uppercase text-on-dark-muted">
                  {col.title}
                </h3>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="font-body text-body-sm text-on-dark-surface hover:text-coral transition-colors duration-state-change"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-body text-body-sm text-on-dark-muted">
            © {new Date().getFullYear()} {BRAND.legalName} All rights reserved. Currency: USD ($).
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/escrow"
              className="font-body text-body-sm text-on-dark-muted hover:text-on-dark-surface transition-colors duration-state-change"
            >
              Terms of Escrow
            </Link>
            <Link
              href="/dashboard/suppliers"
              className="font-body text-body-sm text-on-dark-muted hover:text-on-dark-surface transition-colors duration-state-change"
            >
              KYB Charter
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
