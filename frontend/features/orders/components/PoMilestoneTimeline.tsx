'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import type { PoMilestoneItem } from '../types/order.types';

export function PoMilestoneTimeline({ milestones }: { milestones: PoMilestoneItem[] }) {
  return (
    <section className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-4">
      <span className="font-label text-label-sm uppercase text-on-surface-muted">
        ESCROW RELEASE MILESTONES
      </span>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {milestones.map((m) => {
          const released = m.status === 'RELEASED';
          const eligible = m.status === 'ELIGIBLE';
          const icon = released
            ? m.triggerType === 'ON_DISPATCH'
              ? 'local_shipping'
              : 'check_circle'
            : eligible
              ? 'fact_check'
              : 'lock';
          return (
            <div
              key={m.id}
              className={cn(
                'p-4 rounded-sm border flex items-center justify-between gap-3',
                released
                  ? 'bg-jade-tint border-jade/25'
                  : eligible
                    ? 'bg-surface-secondary border-primary'
                    : 'bg-surface-secondary border-outline'
              )}
            >
              <div className="flex flex-col gap-0.5">
                <span
                  className={cn(
                    'font-label text-label-md',
                    released ? 'text-jade-text' : eligible ? 'text-primary' : 'text-on-surface-muted'
                  )}
                >
                  {m.sequence}. {m.title} ({m.percentage}%)
                </span>
                <span className="font-body text-body-sm text-on-surface tabular-nums">
                  ${Number(m.amount).toLocaleString()} ·{' '}
                  {m.releasedAt ? `Released ${new Date(m.releasedAt).toLocaleDateString()}` : m.triggerType}
                </span>
              </div>
              <span
                className={cn(
                  'material-symbols-outlined text-[22px] shrink-0',
                  released ? 'text-jade-text' : eligible ? 'text-primary' : 'text-on-surface-muted'
                )}
                aria-hidden="true"
              >
                {icon}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
