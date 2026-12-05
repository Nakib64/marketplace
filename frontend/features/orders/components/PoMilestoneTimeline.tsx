'use client';

import React from 'react';
import { CheckCircle2, Clock, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PoMilestoneItem } from '../types/order.types';

export function PoMilestoneTimeline({ milestones }: { milestones: PoMilestoneItem[] }) {
  return (
    <div className="rounded-2xl bg-white border border-[#141413]/10 p-5 space-y-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#63615B]">
        Escrow Milestone Rail
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {milestones.map((m) => {
          const released = m.status === 'RELEASED';
          const eligible = m.status === 'ELIGIBLE';
          return (
            <div
              key={m.id}
              className={cn(
                'rounded-xl border p-4 space-y-1.5',
                released
                  ? 'bg-[#E9EFEA] border-[#C9DBD0]'
                  : eligible
                    ? 'bg-[#F3EDE4] border-[#E3D5C1]'
                    : 'bg-[#FAF9F6] border-[#141413]/10'
              )}
            >
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="uppercase tracking-wider text-[#63615B]">
                  {m.percentage}% · {m.triggerType}
                </span>
                {released ? (
                  <CheckCircle2 className="w-4 h-4 text-[#1B3B32]" />
                ) : eligible ? (
                  <Clock className="w-4 h-4 text-[#8B6B43]" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#63615B]" />
                )}
              </div>
              <p className="font-serif text-base font-medium text-[#141413]">{m.title}</p>
              <p className="text-sm font-semibold tabular-figures text-[#141413]">
                ৳{Number(m.amount).toLocaleString()}
              </p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#63615B]">{m.status}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
