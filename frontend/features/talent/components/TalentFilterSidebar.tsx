'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { FreelancerSearchParams } from '../types/talentTypes';

interface TalentFilterSidebarProps {
  currentParams: FreelancerSearchParams;
  onFilterChange: (params: Partial<FreelancerSearchParams>) => void;
  onReset: () => void;
}

const RATE_BRACKETS = [
  { label: '< $25/hr', min: undefined, max: 25 },
  { label: '$25 - $60/hr', min: 25, max: 60 },
  { label: '$60 - $120/hr', min: 60, max: 120 },
  { label: '$120+/hr', min: 120, max: undefined },
];

const SPECIALIZATIONS = [
  'Packaging Engineering',
  'AQL 2.5 QC Inspection',
  'OEKO-TEX Compliance',
  'Metallurgy & CNC',
  'Supply Chain ERP',
  'Customs & Freight',
];

export function TalentFilterSidebar({
  currentParams,
  onFilterChange,
  onReset,
}: TalentFilterSidebarProps) {
  const currentSkill = currentParams.skills || '';
  const currentMin = currentParams.minRate;
  const currentMax = currentParams.maxRate;

  return (
    <aside className="w-full lg:w-72 shrink-0 flex flex-col gap-6 p-6 rounded-md bg-surface-elevated border border-outline lg:sticky lg:top-24">
      <div className="flex items-center justify-between pb-3 border-b border-outline">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">tune</span>
          <h3 className="font-title text-title-md text-on-surface">Filter Specialists</h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="font-label text-label-md text-primary hover:underline cursor-pointer"
        >
          Reset
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">
          Specialization
        </span>
        <div className="flex flex-col gap-1">
          {SPECIALIZATIONS.map((spec) => {
            const isSelected = currentSkill === spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() => onFilterChange({ skills: isSelected ? undefined : spec })}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-sm font-label text-label-md transition-colors flex items-center justify-between cursor-pointer',
                  isSelected
                    ? 'bg-dark-surface text-on-dark-surface'
                    : 'text-on-surface hover:bg-surface-secondary'
                )}
              >
                <span>{spec}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-4 border-t border-outline">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">
            Hourly Rate
          </span>
          <span className="font-label text-label-md text-primary tabular-nums">
            {currentMin || currentMax
              ? `$${currentMin || 0} - $${currentMax || 250}+`
              : 'Any rate'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {RATE_BRACKETS.map((bracket) => {
            const isMatch = currentMin === bracket.min && currentMax === bracket.max;
            return (
              <button
                key={bracket.label}
                type="button"
                onClick={() =>
                  onFilterChange({
                    minRate: isMatch ? undefined : bracket.min,
                    maxRate: isMatch ? undefined : bracket.max,
                  })
                }
                className={cn(
                  'py-2 px-2.5 rounded-full border font-label text-label-md text-center transition-colors cursor-pointer tabular-nums',
                  isMatch
                    ? 'bg-primary border-primary text-on-primary'
                    : 'bg-surface-secondary border-outline text-on-surface hover:border-outline-strong'
                )}
              >
                {bracket.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-4 border-t border-outline">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">
          Trust &amp; Reliability
        </span>
        <div className="space-y-2 font-body text-body-sm text-on-surface">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-primary w-4 h-4 rounded cursor-pointer" />
            <span>KYB &amp; Identity Verified</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-primary w-4 h-4 rounded cursor-pointer" />
            <span>Top Rated Auditors</span>
          </label>
        </div>
      </div>
    </aside>
  );
}
