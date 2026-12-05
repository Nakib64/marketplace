'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FreelancerSearchParams } from '../types/talentTypes';

interface TalentSearchBarProps {
  currentParams: FreelancerSearchParams;
  onSearch: (params: Partial<FreelancerSearchParams>) => void;
}

export function TalentSearchBar({ currentParams, onSearch }: TalentSearchBarProps) {
  const [query, setQuery] = useState(currentParams.q || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ q: query.trim() || undefined });
  };

  const handleQuickPill = (skillTag: string) => {
    onSearch({ skills: skillTag });
  };

  return (
    <section className="w-full flex flex-col gap-4">
      <nav className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted">
        <Link href="/" className="hover:text-on-surface transition-colors">Home</Link>
        <span>/</span>
        <span className="text-on-surface">Verified Specialists</span>
      </nav>

      <form
        onSubmit={handleSubmit}
        className="p-2 rounded-md bg-surface-elevated border border-outline flex flex-col sm:flex-row items-stretch sm:items-center gap-2 focus-within:border-primary transition-colors duration-state-change"
      >
        <div className="flex-1 flex items-center gap-2.5 px-3 w-full">
          <span className="material-symbols-outlined text-[18px] text-on-surface-muted shrink-0" aria-hidden="true">search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search specialists by AQL, CAD, customs compliance, or skills..."
            className="w-full bg-transparent border-none outline-none font-body text-body-md text-on-surface placeholder:text-on-surface-muted py-1.5"
          />
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-6 h-10 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors duration-state-change shrink-0 cursor-pointer"
        >
          Search Specialists
        </button>
      </form>

      <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
        <span className="font-label text-label-sm uppercase text-on-surface-muted pr-1">DISCIPLINES:</span>
        {[
          { label: 'Packaging CAD', tag: 'Packaging' },
          { label: 'AQL Inspection', tag: 'AQL' },
          { label: 'Textile QA', tag: 'OEKO-TEX' },
          { label: 'CNC Metallurgy', tag: 'CNC' },
          { label: 'Customs & ERP', tag: 'ERP' },
        ].map((item) => (
          <button
            key={item.tag}
            type="button"
            onClick={() => handleQuickPill(item.tag)}
            className="px-3.5 py-1.5 rounded-full bg-surface-elevated border border-outline hover:border-outline-strong text-on-surface font-label text-label-md shrink-0 transition-colors cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
