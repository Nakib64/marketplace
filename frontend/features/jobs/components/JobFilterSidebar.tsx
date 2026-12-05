'use client';

import React, { useState } from 'react';
import { JobSearchParams } from '../types/jobsTypes';
import { cn } from '@/lib/utils';

interface JobFilterSidebarProps {
  currentParams: JobSearchParams;
  onUpdate: (filters: Partial<JobSearchParams>) => void;
  onClear: () => void;
}

export function JobFilterSidebar({ currentParams, onUpdate, onClear }: JobFilterSidebarProps) {
  const [minBudget, setMinBudget] = useState(currentParams.minBudget || '');
  const [maxBudget, setMaxBudget] = useState(currentParams.maxBudget || '');

  const categories = [
    { label: 'Packaging & Corrugated', slug: 'packaging', count: '420' },
    { label: 'Textiles & RMG Trim', slug: 'textiles', count: '580' },
    { label: 'Industrial Hardware', slug: 'hardware', count: '390' },
    { label: 'Logistics & QC Audit', slug: 'logistics-qc', count: '185' },
    { label: 'Safety Equipment & PPE', slug: 'safety-ppe', count: '140' },
  ];

  const applyBudget = (min?: number, max?: number) => {
    onUpdate({ minBudget: min, maxBudget: max });
  };

  return (
    <aside className="w-full lg:w-[280px] shrink-0 bg-surface-elevated rounded-md p-6 border border-outline flex flex-col gap-6 lg:sticky lg:top-24">
      <div className="flex items-center justify-between pb-3 border-b border-outline">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">tune</span>
          <h3 className="font-title text-title-md text-on-surface">Filter Tenders</h3>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="font-label text-label-md text-primary hover:underline cursor-pointer"
        >
          Clear All
        </button>
      </div>

      {/* Categories */}
      <div className="flex flex-col gap-2.5">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">Category</span>
        <div className="flex flex-col gap-2.5">
          {categories.map((cat) => {
            const isSelected = currentParams.category === cat.slug;
            return (
              <label
                key={cat.slug}
                onClick={() => onUpdate({ category: isSelected ? undefined : cat.slug })}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    readOnly
                    className="accent-primary w-4 h-4 rounded cursor-pointer"
                  />
                  <span
                    className={cn(
                      'font-body text-body-sm transition-colors',
                      isSelected ? 'text-primary font-semibold' : 'text-on-surface'
                    )}
                  >
                    {cat.label}
                  </span>
                </div>
                <span className="font-body text-body-sm text-on-surface-muted tabular-nums">{cat.count}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Budget Range */}
      <div className="flex flex-col gap-3 pt-4 border-t border-outline">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Budget Range</span>
          <span className="font-label text-label-md text-primary">USD ($)</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center bg-surface-secondary px-3 py-2 rounded-sm border border-outline">
            <span className="font-body text-body-sm text-on-surface-muted mr-1">$</span>
            <input
              type="number"
              placeholder="Min"
              value={minBudget}
              onChange={(e) => setMinBudget(e.target.value)}
              onBlur={() => onUpdate({ minBudget: minBudget ? Number(minBudget) : undefined })}
              className="bg-transparent font-body text-body-sm text-on-surface w-full focus:outline-none tabular-nums"
            />
          </div>
          <div className="flex items-center bg-surface-secondary px-3 py-2 rounded-sm border border-outline">
            <span className="font-body text-body-sm text-on-surface-muted mr-1">$</span>
            <input
              type="number"
              placeholder="Max"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              onBlur={() => onUpdate({ maxBudget: maxBudget ? Number(maxBudget) : undefined })}
              className="bg-transparent font-body text-body-sm text-on-surface w-full focus:outline-none tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {[
            { label: '$250-$1k', min: 250, max: 1000 },
            { label: '$1k-$2.5k', min: 1000, max: 2500 },
            { label: '$2.5k-$10k', min: 2500, max: 10000 },
            { label: '$10k+', min: 10000, max: undefined },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => applyBudget(b.min, b.max)}
              className="font-label text-label-md px-3 py-1 bg-surface-secondary border border-outline hover:border-outline-strong rounded-full text-on-surface transition-colors cursor-pointer tabular-nums"
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
