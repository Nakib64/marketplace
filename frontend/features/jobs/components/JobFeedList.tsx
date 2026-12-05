'use client';

import React from 'react';
import { ChevronLeft, ChevronRight, Briefcase } from 'lucide-react';
import { Job } from '../types/jobsTypes';
import { JobCard } from './JobCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

interface JobFeedListProps {
  jobs: Job[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
}

export function JobFeedList({
  jobs,
  total,
  page,
  totalPages,
  isLoading,
  onPageChange,
  onClearFilters,
}: JobFeedListProps) {
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-44 rounded-md bg-surface-secondary border border-outline animate-pulse" />
        ))}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="flex-1">
        <EmptyState
          icon={Briefcase}
          title="No Open Service Tenders Found"
          description="We couldn't find any service tenders matching your current criteria. Try adjusting filters or search terms."
          actionLabel="Clear All Filters"
          onAction={onClearFilters}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex items-center justify-between bg-surface-elevated rounded-md px-5 py-3.5 border border-outline">
        <div className="flex items-center gap-2 tabular-nums">
          <span className="font-title text-title-md text-on-surface">{total} active tenders</span>
          <span className="text-on-surface-muted">·</span>
          <span className="font-label text-label-md text-primary">Page {page} of {totalPages}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6">
          <Button
            variant="outline"
            size="sm"
            isPill
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>
          <span className="px-4 font-label text-label-md text-on-surface-muted tabular-nums">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            isPill
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
