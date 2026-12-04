'use client';

import React from 'react';
import Link from 'next/link';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';

const FOOTER_COLUMNS = [
  {
    title: 'Sourcing & Catalog',
    links: [
      { label: 'Curated B2B Catalog', href: '/#catalog' },
      { label: 'Material Collections', href: '/#categories' },
      { label: 'Verified Manufacturers', href: '/freelancers' },
      { label: 'Active RFQ Tenders', href: '/jobs' },
    ],
  },
  {
    title: 'Escrow & Compliance',
    links: [
      { label: '4-Stage Procurement Flow', href: '/#workflow' },
      { label: 'Post a Bulk RFQ', href: '/client/jobs/new' },
      { label: 'KYB Factory Verification', href: '/#suppliers' },
      { label: 'Supplier Onboarding', href: '/register' },
    ],
  },
  {
    title: 'Settlement Rails',
    links: [
      { label: 'Escrow Ledger', href: '/wallet' },
      { label: 'Purchase Orders', href: '/contracts' },
      { label: 'Buyer Workspace', href: '/client/jobs' },
      { label: 'Member Sign In', href: '/login' },
    ],
  },
];

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#141413] text-[#FAF9F6] pt-20 pb-24 md:pb-12 border-t border-[#FAF9F6]/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[#FAF9F6]/10">
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <BrandThemeLogo className="w-7 h-7" inverted />
              <span className="font-serif text-xl font-medium tracking-[0.16em] uppercase text-[#FAF9F6]">
                {BRAND.name}
              </span>
            </div>
            <p className="text-sm text-[#B8B3A8] leading-relaxed max-w-sm">
              {BRAND.description}
            </p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B6B43]">
              SSLCommerz · Corporate Bank EFT/RTGS · KYB Verified
            </p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-4">
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8B3A8]">
                  {col.title}
                </h4>
                <ul className="space-y-2.5 text-xs text-[#FAF9F6]/80">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="hover:text-[#FAF9F6] hover:underline underline-offset-4 transition-colors"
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

        <div className="pt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[11px] text-[#9D9A92]">
          <p>© {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.</p>
          <p>Protected B2B Purchase Orders · Dhaka & Global Export Corridors</p>
        </div>
      </div>
    </footer>
  );
};
