'use client';

import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';

export interface PerformanceGoal {
  label: string;
  completed: boolean;
  color: string;
}

export function PerformanceGauge({
  percentage = 88,
  subtitle = 'Success',
  goals,
}: {
  percentage?: number;
  subtitle?: string;
  goals?: PerformanceGoal[];
}) {
  const displayGoals: PerformanceGoal[] =
    goals && goals.length > 0
      ? goals
      : [
          { label: 'Moderate open bids (2/3)', completed: false, color: '#E59500' },
          { label: 'Audit funded contracts (2/2)', completed: true, color: '#254EDB' },
          { label: 'Reconcile vault solvency (1/1)', completed: true, color: '#0F9D68' },
        ];

  return (
    <div className="flex flex-col items-center justify-between h-full space-y-4">
      <div className="relative w-full max-w-[240px] flex items-center justify-center pt-2">
        <svg viewBox="0 0 200 125" className="w-full overflow-visible">
          <path
            d="M 25 105 A 75 75 0 0 1 175 105"
            fill="none"
            stroke="#F3F5F8"
            strokeWidth="14"
            strokeLinecap="round"
          />

          <path
            d="M 25 105 A 75 75 0 0 1 54 52"
            fill="none"
            stroke="#0F9D68"
            strokeWidth="14"
            strokeLinecap="round"
          />

          <path
            d="M 64 42 A 75 75 0 0 1 136 42"
            fill="none"
            stroke="#254EDB"
            strokeWidth="14"
            strokeLinecap="round"
          />

          <path
            d="M 146 52 A 75 75 0 0 1 175 105"
            fill="none"
            stroke="#E85D3F"
            strokeWidth="14"
            strokeLinecap="round"
          />

          <text
            x="100"
            y="85"
            textAnchor="middle"
            className="text-[28px] font-black fill-[#121524]"
            style={{ fontFamily: 'var(--font-jakarta)' }}
          >
            {percentage}%
          </text>
          <text
            x="100"
            y="105"
            textAnchor="middle"
            className="text-[12px] font-semibold fill-[#52586B]"
            style={{ fontFamily: 'var(--font-jakarta)' }}
          >
            {subtitle}
          </text>
        </svg>
      </div>

      <div className="w-full space-y-2.5 pt-2 border-t border-outline text-xs">
        {displayGoals.map((g, idx) => (
          <div key={idx} className="flex items-center justify-between text-on-surface">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: g.color }}
              />
              <span className="font-semibold text-on-surface truncate">{g.label}</span>
            </div>
            {g.completed ? (
              <CheckCircle2 className="h-4 w-4 text-[#16a34a] shrink-0" />
            ) : (
              <Circle className="h-4 w-4 text-[#9ca3af] shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
