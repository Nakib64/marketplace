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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-outline bg-surface-elevated p-4">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setFilter(t.value)}
              className={cn(
                'px-4 py-2 rounded-full font-label text-label-md transition-colors cursor-pointer',
                filter === t.value
                  ? 'bg-dark-surface text-on-dark-surface'
                  : 'text-on-surface-muted hover:text-on-surface bg-surface-secondary border border-outline',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Queue
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-md border border-outline bg-surface-elevated p-10 text-center font-body text-body-sm text-on-surface-muted">
          Loading organization KYB dossiers...
        </div>
      ) : orgs.length === 0 ? (
        <div className="rounded-md border border-outline bg-surface-elevated p-10 text-center font-body text-body-sm text-on-surface-muted">
          No organizations found for status {filter}.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orgs.map((org) => (
            <KybOrgCard key={org.id} org={org} onUpdated={() => refetch()} />
          ))}
        </div>
      )}
    </div>
  );
}
