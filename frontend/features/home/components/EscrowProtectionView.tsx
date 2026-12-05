'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

const ESCROW_GATES = [
  {
    step: '01',
    title: 'Sealed BOQ Tender & Landed Quote Lock',
    desc: 'Buyers publish itemized Bill of Quantities (BOQ) tenders. KYB-verified suppliers submit locked unit, freight, and duty pricing in USD.',
    badge: 'BLIND BIDDING',
  },
  {
    step: '02',
    title: 'Stripe Checkout or Corporate Wire Escrow Deposit',
    desc: 'Orders up to $25,000 USD settle instantaneously via Stripe Checkout (Visa/Mastercard/ACH Direct). Larger lots fund into dedicated Corporate Escrow via Wire transfer slip.',
    badge: 'RING-FENCED USD',
  },
  {
    step: '03',
    title: 'Advance Mobilization & Production Telemetry',
    desc: 'Once escrow clears, the 30% mobilization tranche releases to the factory while the remaining 70% stays cryptographically locked.',
    badge: '30% ADVANCE',
  },
  {
    step: '04',
    title: 'Carrier Dispatch & Goods Receipt Note (GRN)',
    desc: '40% releases against verified Bill of Lading / Waybill dispatch; final 30% settles only after Buyer signs off physical AQL 2.5 GRN inspection.',
    badge: 'GRN QUALITY GATE',
  },
];

function computeProgressiveFeePct(amount: number): number {
  if (amount <= 1000) return 5.0;
  if (amount <= 10000) return 3.5;
  return 2.0;
}

export function EscrowProtectionView() {
  const [orderAmount, setOrderAmount] = useState(12500);

  const calc = useMemo(() => {
    const safe = Math.max(100, Number.isFinite(orderAmount) ? orderAmount : 0);
    const feeRate = computeProgressiveFeePct(safe);
    const platformFee = Math.round(safe * (feeRate / 100) * 100) / 100;
    const adv30 = Math.round(safe * 0.3 * 100) / 100;
    const disp40 = Math.round(safe * 0.4 * 100) / 100;
    const grn30 = Math.round((safe - adv30 - disp40) * 100) / 100;
    const stripeEligible = safe <= 25000;
    return { safe, feeRate, platformFee, adv30, disp40, grn30, stripeEligible };
  }, [orderAmount]);

  return (
    <div className="bg-surface min-h-screen">
      {/* Hero Banner */}
      <section className="bg-dark-surface text-on-dark-surface border-b border-dark-outline py-14 lg:py-20">
        <div className="max-w-[1360px] mx-auto px-5 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-label text-label-sm uppercase text-coral">
              INSTITUTIONAL USD SETTLEMENT CHARTER
            </span>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-balance">
              Zero counterparty risk from PO to factory gate.
            </h1>
            <p className="font-body text-body-lg text-on-dark-muted max-w-2xl">
              Every Meridian Purchase Order holds buyer capital in ring-fenced USD escrow via Stripe
              and corporate treasury rails—releasing funds in verifiable 30 / 40 / 30 milestones only
              as production, shipping, and AQL 2.5 GRN inspections clear.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/dashboard/rfqs/new"
                className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover transition-colors"
              >
                Create Escrow RFQ ↗
              </Link>
              <Link
                href="/dashboard/wallet"
                className="inline-flex items-center justify-center rounded-full border border-dark-outline bg-dark-surface-elevated text-on-dark-surface px-6 py-3 font-label text-label-lg hover:border-coral transition-colors"
              >
                Open Organization Vault
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="p-5 rounded-md border border-dark-outline bg-dark-surface-elevated flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-dark-muted">DEFAULT SPLIT</span>
              <span className="font-headline text-headline-md text-on-dark-surface tabular-nums">30 / 40 / 30</span>
              <span className="font-body text-body-sm text-on-dark-muted">Advance · Dispatch · GRN</span>
            </div>
            <div className="p-5 rounded-md border border-dark-outline bg-dark-surface-elevated flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-dark-muted">STRIPE ONLINE CAP</span>
              <span className="font-headline text-headline-md text-jade tabular-nums">$25,000</span>
              <span className="font-body text-body-sm text-on-dark-muted">Instant USD Checkout</span>
            </div>
            <div className="p-5 rounded-md border border-dark-outline bg-dark-surface-elevated flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-dark-muted">WIRE / ACH CAP</span>
              <span className="font-headline text-headline-md text-on-dark-surface tabular-nums">Unlimited</span>
              <span className="font-body text-body-sm text-on-dark-muted">SWIFT &amp; Corporate ACH</span>
            </div>
            <div className="p-5 rounded-md border border-dark-outline bg-dark-surface-elevated flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-dark-muted">DISPUTE SLA</span>
              <span className="font-headline text-headline-md text-coral tabular-nums">14 Days</span>
              <span className="font-body text-body-sm text-on-dark-muted">Arbitrated Evidence Review</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Calculator + 4 Gates */}
      <section className="max-w-[1360px] mx-auto px-5 lg:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-coral-text">FOUR-GATE WORKFLOW</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface">
              How Meridian Staged Escrow Releases Work
            </h2>
          </div>

          <div className="flex flex-col gap-4">
            {ESCROW_GATES.map((g) => (
              <div
                key={g.step}
                className="p-6 rounded-md border border-outline bg-surface-elevated flex items-start gap-5"
              >
                <span className="w-10 h-10 rounded-md bg-primary-tint text-primary font-headline text-title-md flex items-center justify-center shrink-0 tabular-nums">
                  {g.step}
                </span>
                <div className="flex flex-col gap-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-title text-title-lg text-on-surface">{g.title}</h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-secondary border border-outline font-label text-label-sm text-on-surface-muted">
                      {g.badge}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-muted leading-relaxed">
                    {g.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive USD Milestone & Fee Simulator */}
        <div className="lg:col-span-5 p-6 lg:p-8 rounded-md border border-outline bg-surface-elevated flex flex-col gap-6">
          <div className="flex flex-col gap-1 border-b border-outline pb-4">
            <span className="font-label text-label-sm uppercase text-primary">
              LIVE USD CALCULATOR
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Simulate PO Milestones &amp; Platform Fee
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="escrow-sim-amount" className="font-label text-label-md text-on-surface">
              Gross Purchase Order Value (USD)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-title text-title-md text-on-surface-muted">
                $
              </span>
              <input
                id="escrow-sim-amount"
                type="number"
                min={100}
                step={100}
                value={orderAmount}
                onChange={(e) => setOrderAmount(Number(e.target.value))}
                className="w-full h-12 pl-8 pr-4 rounded-sm border border-outline-strong bg-surface text-title-md font-bold text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {[750, 3500, 12500, 48000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setOrderAmount(preset)}
                  className="px-3 py-1 rounded-full border border-outline bg-surface-secondary hover:border-primary font-label text-label-sm text-on-surface cursor-pointer tabular-nums transition-colors"
                >
                  {formatCurrency(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-sm border border-outline bg-surface-secondary p-4 flex flex-col gap-3 tabular-nums">
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-on-surface-muted">Gate 1 · Advance Mobilization (30%)</span>
              <span className="font-bold text-on-surface">{formatCurrency(calc.adv30)}</span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-on-surface-muted">Gate 2 · Waybill Dispatch (40%)</span>
              <span className="font-bold text-on-surface">{formatCurrency(calc.disp40)}</span>
            </div>
            <div className="flex items-center justify-between text-body-sm">
              <span className="text-on-surface-muted">Gate 3 · GRN Inspection Release (30%)</span>
              <span className="font-bold text-jade-text">{formatCurrency(calc.grn30)}</span>
            </div>
            <div className="border-t border-outline pt-3 flex items-center justify-between text-body-sm">
              <span className="text-on-surface-muted">Progressive Take-Rate ({calc.feeRate.toFixed(1)}%)</span>
              <span className="font-bold text-primary">{formatCurrency(calc.platformFee)}</span>
            </div>
          </div>

          <div
            className={
              calc.stripeEligible
                ? 'p-4 rounded-sm bg-jade-tint border border-jade/25 flex flex-col gap-1'
                : 'p-4 rounded-sm bg-saffron-tint border border-saffron/25 flex flex-col gap-1'
            }
          >
            <span className="font-label text-label-md text-on-surface">
              Recommended Clearing Rail:{' '}
              {calc.stripeEligible ? 'Stripe Checkout (Instant USD)' : 'Corporate SWIFT / ACH Wire Transfer'}
            </span>
            <span className="font-body text-body-sm text-on-surface-muted">
              {calc.stripeEligible
                ? 'Orders up to $25,000 USD support instant Stripe card, Apple Pay, and ACH Direct Debit.'
                : 'Orders above $25,000 USD settle via Corporate Wire / ACH remittance proof audited by treasury.'}
            </span>
          </div>

          <Link
            href="/dashboard/orders"
            className="w-full text-center rounded-full bg-primary text-on-primary py-3 font-label text-label-lg hover:bg-primary-hover transition-colors"
          >
            Inspect Live Purchase Orders ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
