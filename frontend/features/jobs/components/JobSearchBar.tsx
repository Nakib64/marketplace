'use client';

import React, { useState } from 'react';
import { JobSearchParams } from '../types/jobsTypes';

interface JobSearchBarProps {
  currentParams: JobSearchParams;
  onSearch: (filters: Partial<JobSearchParams>) => void;
}

export function JobSearchBar({ currentParams, onSearch }: JobSearchBarProps) {
  const [query, setQuery] = useState(currentParams.q || '');
  const [category, setCategory] = useState(currentParams.category || 'all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      q: query || undefined,
      category: category === 'all' ? undefined : category,
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <form
        onSubmit={handleSubmit}
        className="bg-surface-elevated rounded-md p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2 border border-outline focus-within:border-primary transition-colors duration-state-change"
      >
        <div className="flex items-center flex-1 px-3 py-1.5 gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-on-surface-muted shrink-0" aria-hidden="true">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search QA audits, packaging CAD, customs compliance tenders..."
            className="bg-transparent font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:outline-none w-full"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-10 px-3.5 rounded-sm bg-surface-secondary text-on-surface font-label text-label-md focus:outline-none cursor-pointer border border-outline"
        >
          <option value="all">All Service Categories</option>
          <option value="development">Development &amp; IT</option>
          <option value="design">Design &amp; Creative</option>
          <option value="mobile">Mobile Apps</option>
          <option value="security">Security &amp; Audit</option>
        </select>

        <button
          type="submit"
          className="bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md px-6 h-10 rounded-full transition-colors duration-state-change cursor-pointer shrink-0"
        >
          Search Tenders
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="font-label text-label-sm uppercase text-on-surface-muted pl-1">STATUS:</span>
          <span className="px-3 py-1 rounded-full bg-jade-tint text-jade-text font-label text-label-md inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-jade" />
            Escrow Protected
          </span>
          <span className="px-3 py-1 rounded-full bg-surface-elevated text-on-surface-muted border border-outline font-label text-label-md">
            KYB Verified Clients
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="material-symbols-outlined text-[16px] text-on-surface-muted" aria-hidden="true">sort</span>
          <select
            value={currentParams.sortBy || 'createdAt'}
            onChange={(e) => onSearch({ sortBy: e.target.value as 'createdAt' | 'budget' })}
            className="h-9 px-3 rounded-full bg-surface-elevated text-on-surface font-label text-label-md focus:outline-none cursor-pointer border border-outline"
          >
            <option value="createdAt">Newest Tenders</option>
            <option value="budget">Highest Fixed Budget</option>
          </select>
        </div>
      </div>
    </div>
  );
}
