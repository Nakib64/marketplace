'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { UserRole } from '@/types/user';
import { RegisterForm } from './RegisterForm';
import { BrandThemeLogo } from '@/components/ui/BrandThemeLogo';
import { BRAND } from '@/lib/brand';
import { STUDIO_MEDIA } from '@/features/home/data/b2bShowcaseData';
import { cn } from '@/lib/utils';

type RegistrationPersona = 'buyer' | 'supplier';

const PERSONA_META: Record<
  RegistrationPersona,
  {
    role: UserRole | 'BUYER' | 'SUPPLIER';
    headline: string;
    desc: string;
    buttonLabel: string;
    emailPlaceholder: string;
  }
> = {
  buyer: {
    role: 'BUYER',
    headline: 'Corporate Buyer Onboarding',
    desc: 'Issue sealed multi-line BOQ tenders, fund POs into ring-fenced escrow, and sign digital GRNs on delivery.',
    buttonLabel: 'Corporate Buyer Account',
    emailPlaceholder: 'sourcing@meridian-buyer.com',
  },
  supplier: {
    role: 'SUPPLIER',
    headline: 'Supplier Manufacturer Onboarding',
    desc: 'Publish tiered MOQ SKUs in USD, bid on sealed corporate RFQs, and receive guaranteed T+1 Stripe Connect or ACH settlement.',
    buttonLabel: 'Supplier Mill Account',
    emailPlaceholder: 'exports@factorymill.com',
  },
};

export function RegisterView() {
  const [persona, setPersona] = useState<RegistrationPersona>('buyer');
  const activeMeta = PERSONA_META[persona];

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-screen bg-surface">
      {/* Left (5 cols): 3-Gate KYB Onboarding Blueprint */}
      <section className="hidden lg:flex lg:col-span-5 bg-dark-surface text-on-dark-surface relative overflow-hidden flex-col justify-between p-12">
        <Image
          src={STUDIO_MEDIA.textileMill}
          alt="Audited Industrial Textile Mill"
          fill
          priority
          sizes="42vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-surface via-dark-surface/85 to-dark-surface/70" />

        <div className="relative z-10 flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandThemeLogo className="w-[30px] h-[30px]" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-dark-surface">
              {BRAND.name}
            </span>
          </Link>
        </div>

        <div className="relative z-10 flex flex-col gap-8 my-auto py-10">
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm uppercase text-coral">KYB ONBOARDING PROTOCOL</p>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-surface text-balance">
              {activeMeta.headline}
            </h2>
            <p className="font-body text-body-md text-on-dark-muted">{activeMeta.desc}</p>
          </div>

          <div className="border-y border-dark-outline divide-y divide-dark-outline">
            <div className="py-4 flex items-start gap-4">
              <span className="font-label text-label-md text-coral tabular-nums pt-0.5">01</span>
              <div>
                <p className="font-title text-title-md text-on-dark-surface">
                  Work Email &amp; Entity Profile
                </p>
                <p className="font-body text-body-sm text-on-dark-muted">
                  Verify your corporate domain and primary trade role.
                </p>
              </div>
            </div>
            <div className="py-4 flex items-start gap-4">
              <span className="font-label text-label-md text-coral tabular-nums pt-0.5">02</span>
              <div>
                <p className="font-title text-title-md text-on-dark-surface">
                  Corporate Registration &amp; Tax ID
                </p>
                <p className="font-body text-body-sm text-on-dark-muted">
                  Automated KYB &amp; EIN/VAT verification within 24 hours.
                </p>
              </div>
            </div>
            <div className="py-4 flex items-start gap-4">
              <span className="font-label text-label-md text-coral tabular-nums pt-0.5">03</span>
              <div>
                <p className="font-title text-title-md text-on-dark-surface">
                  USD ($) Escrow &amp; Commercial Invoice
                </p>
                <p className="font-body text-body-sm text-on-dark-muted">
                  Instant access to Stripe USD Checkout &amp; Corporate ACH / Wire settlement rails.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 font-body text-body-sm text-on-dark-muted">
          Zero listing fees for Corporate Buyers · Audited Mill Network
        </p>
      </section>

      {/* Right (7 cols): Interactive Onboarding Form */}
      <section className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-12 lg:p-16 bg-surface">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:hidden">
            <BrandThemeLogo className="w-7 h-7" />
            <span className="font-headline text-headline-sm tracking-widest uppercase text-on-surface">
              {BRAND.name}
            </span>
          </Link>
          <Link
            href="/"
            className="font-label text-label-md text-on-surface-muted hover:text-on-surface"
          >
            ← Storefront
          </Link>
          <Link
            href="/login"
            className="font-label text-label-md text-primary hover:text-primary-hover"
          >
            Sign In →
          </Link>
        </header>

        <div className="w-full max-w-lg mx-auto py-10 flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <p className="font-label text-label-sm uppercase text-coral-text">
              ACCOUNT REGISTRATION
            </p>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
              Create your {BRAND.name} account
            </h1>
            <p className="font-body text-body-md text-on-surface-muted">
              Select your trade role to configure KYB verification and escrow settlement.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface">Select Account Role</span>
            <div role="radiogroup" aria-label="Account role" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'buyer', title: 'Corporate Buyer', sub: 'Post RFQs & fund POs' },
                  { id: 'supplier', title: 'Supplier Mill', sub: 'List USD SKUs & bid' },
                ] as const
              ).map((item) => {
                const isSelected = persona === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setPersona(item.id)}
                    className={cn(
                      'rounded-sm px-3.5 py-3 text-left transition-colors duration-state-change cursor-pointer',
                      isSelected
                        ? 'border-2 border-primary bg-surface-elevated'
                        : 'border border-outline bg-surface-elevated hover:border-outline-strong'
                    )}
                  >
                    <span
                      className={cn(
                        'font-label text-label-md block',
                        isSelected ? 'text-primary' : 'text-on-surface'
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="font-body text-body-sm text-on-surface-muted">{item.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <RegisterForm
            selectedRole={activeMeta.role}
            submitLabel={`Create ${activeMeta.buttonLabel}`}
            emailPlaceholder={activeMeta.emailPlaceholder}
          />
        </div>

        <footer className="flex items-center justify-between font-body text-body-sm text-on-surface-muted">
          <span>© {new Date().getFullYear()} {BRAND.legalName}</span>
          <Link href="/verify-email" className="hover:text-on-surface">
            Verify Email
          </Link>
        </footer>
      </section>
    </div>
  );
}
