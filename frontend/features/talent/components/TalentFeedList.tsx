import React from 'react';
import { Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { FreelancerProfile } from '../types/talentTypes';
import { TalentCard } from './TalentCard';

interface TalentFeedListProps {
  freelancers: FreelancerProfile[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  onPageChange: (newPage: number) => void;
  onResetFilters: () => void;
}

export function TalentFeedList({
  freelancers,
  total,
  page,
  totalPages,
  isLoading,
  onPageChange,
  onResetFilters,
}: TalentFeedListProps) {
  return (
    <div className="flex-1 flex flex-col gap-5 w-full">
      <div className="flex items-center justify-between px-5 py-3.5 rounded-md bg-surface-elevated border border-outline">
        <div className="flex items-center gap-2 tabular-nums">
          <h2 className="font-title text-title-md text-on-surface">{total} specialists found</h2>
          <span className="text-on-surface-muted">·</span>
          <span className="font-label text-label-md text-jade-text flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-jade" />
            Verified available
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-md bg-surface-secondary border border-outline animate-pulse h-48" />
          ))}
        </div>
      ) : freelancers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No Specialists Found"
          description="Try adjusting your specialization, hourly rate range, or search keywords."
          actionLabel="Reset All Filters"
          onAction={onResetFilters}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {freelancers.map((profile) => (
            <TalentCard key={profile.id} profile={profile} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            variant="outline"
            size="sm"
            isPill
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            leftIcon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>
          <span className="font-label text-label-md text-on-surface-muted tabular-nums">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            isPill
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            rightIcon={<ChevronRight className="w-4 h-4" />}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
