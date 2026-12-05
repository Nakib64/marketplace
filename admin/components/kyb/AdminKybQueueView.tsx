'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminKybApi } from '@/lib/api/adminApi';
import type { KybStatus } from '@/lib/api/adminB2bTypes';
import { KybOrgCard } from './KybOrgCard';
import { RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS: Array<{ label: string; value: KybStatus | 'ALL' }> = [
  { label: 'All Filings', value: 'ALL' },
  { label: 'Pending Review', value: 'PENDING_REVIEW' },
  { label: 'Unverified', value: 'UNVERIFIED' },
  { label: 'Verified', value: 'VERIFIED' },
  { label: 'Rejected', value: 'REJECTED' },
];

export function AdminKybQueueView() {
  const [filter, setFilter] = useState<KybStatus | 'ALL'>('ALL');

  const { data: orgs = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-kyb-queue', filter],
    queryFn: () => adminKybApi.getQueue(filter === 'ALL' ? undefined : filter),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-outline-variant bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setFilter(t.value)}
              className={cn(
                'px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer',
                filter === t.value
                  ? 'bg-primary text-white shadow-2xs'
                  : 'text-on-surface-variant hover:text-on-surface bg-surface-container',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Queue
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-outline-variant bg-white p-10 text-center text-xs text-outline">
          Loading organization KYB dossiers...
        </div>
      ) : orgs.length === 0 ? (
        <div className="rounded-2xl border border-outline-variant bg-white p-10 text-center text-xs text-outline">
          No organizations found for status {filter}.
        </div>
      ) : (
        <div className="space-y-4">
          {orgs.map((org) => (
            <KybOrgCard key={org.id} org={org} onUpdated={() => refetch()} />
          ))}
        </div>
      )}
    </div>
  );
}
