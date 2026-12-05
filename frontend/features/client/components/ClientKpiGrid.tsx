import React, { useMemo } from 'react';
import { Job } from '@/features/jobs/types/jobsTypes';

interface ClientKpiGridProps {
  jobs?: Job[];
}

export const ClientKpiGrid: React.FC<ClientKpiGridProps> = ({ jobs = [] }) => {
  const stats = useMemo(() => {
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter((j) => j.status === 'OPEN').length;
    const inProgressJobs = jobs.filter((j) => j.status === 'IN_PROGRESS').length;
    const completedJobs = jobs.filter((j) => j.status === 'COMPLETED').length;

    const totalProposals = jobs.reduce((acc, j) => {
      return acc + (j._count?.proposals || 0);
    }, 0);

    const totalBudgetCommitted = jobs
      .filter((j) => j.status === 'OPEN' || j.status === 'IN_PROGRESS')
      .reduce((acc, j) => acc + Number(j.budget || 0), 0);

    return {
      totalJobs,
      activeJobs,
      inProgressJobs,
      completedJobs,
      totalProposals,
      totalBudgetCommitted,
    };
  }, [jobs]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-on-surface-muted mb-3">
          <span className="font-label text-label-sm uppercase">Active Escrow Budget</span>
          <div className="w-8 h-8 rounded-sm bg-jade-tint text-jade-text flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">lock</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="font-headline text-headline-md text-on-surface">
            ${stats.totalBudgetCommitted.toLocaleString()}
          </div>
          <div className="font-body text-body-sm text-on-surface-muted pt-1">
            Across {stats.activeJobs + stats.inProgressJobs} active listings
          </div>
        </div>
      </div>

      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-on-surface-muted mb-3">
          <span className="font-label text-label-sm uppercase">Active Job Posts</span>
          <div className="w-8 h-8 rounded-sm bg-surface-secondary text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">work</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="font-headline text-headline-md text-on-surface">
            {stats.activeJobs} Open
          </div>
          <div className="font-body text-body-sm text-on-surface-muted pt-1">
            Accepting specialist bids
          </div>
        </div>
      </div>

      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-on-surface-muted mb-3">
          <span className="font-label text-label-sm uppercase">Candidate Proposals</span>
          <div className="w-8 h-8 rounded-sm bg-surface-secondary text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">group</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="font-headline text-headline-md text-primary">
            {stats.totalProposals} Bids
          </div>
          <div className="font-body text-body-sm text-on-surface-muted pt-1">
            Across all tender posts
          </div>
        </div>
      </div>

      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between text-on-surface-muted mb-3">
          <span className="font-label text-label-sm uppercase">All-Time Postings</span>
          <div className="w-8 h-8 rounded-sm bg-surface-secondary text-on-surface flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">verified</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <div className="font-headline text-headline-md text-on-surface">
            {stats.totalJobs} Created
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-on-surface-variant">{stats.completedJobs} completed contracts</span>
            <span className="text-xs text-primary font-semibold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[13px]">check_circle</span> 100% Escrow
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
