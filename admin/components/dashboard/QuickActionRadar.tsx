'use client';

import React from 'react';
import Link from 'next/link';
import { WalletCards, Scale, Sliders, Users, ArrowRight } from 'lucide-react';

export function QuickActionRadar() {
  const actions = [
    {
      title: 'Review Payout Queue',
      desc: 'Verify Stripe Connect, ACH, and SWIFT Wire withdrawal requests.',
      href: '/payouts',
      icon: WalletCards,
    },
    {
      title: 'Arbitrate Disputes',
      desc: 'Inspect contract transcripts and issue split rulings.',
      href: '/disputes',
      icon: Scale,
    },
    {
      title: 'User & KYB Governance',
      desc: 'Approve KYB dossiers, assign roles, or freeze risk accounts.',
      href: '/users',
      icon: Users,
    },
    {
      title: 'Emergency Switches',
      desc: 'Control circuit breakers and 4-eyes approval ceilings.',
      href: '/settings',
      icon: Sliders,
    },
  ];

  return (
    <div className="rounded-md border border-outline bg-surface-elevated p-6">
      <h2 className="font-headline text-headline-sm text-on-surface mb-4">
        Quick Action Radar
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link
              key={idx}
              href={act.href}
              className="group flex items-start gap-4 p-4 rounded-sm bg-surface-secondary border border-outline hover:border-primary hover:bg-surface-elevated transition-colors duration-150 cursor-pointer"
            >
              <div className="p-2.5 rounded-sm bg-surface-elevated border border-outline text-primary group-hover:bg-primary group-hover:text-on-primary transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-title text-title-md text-on-surface group-hover:text-primary transition-colors block mb-1">
                  {act.title}
                </span>
                <p className="font-body text-body-sm text-on-surface-muted leading-relaxed">{act.desc}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-on-surface-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
