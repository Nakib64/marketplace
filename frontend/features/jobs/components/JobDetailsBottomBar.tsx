import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { Job } from '../types/jobsTypes';

interface JobDetailsBottomBarProps {
  job: Job;
}

export function JobDetailsBottomBar({ job }: JobDetailsBottomBarProps) {
  const { user } = useAuthStore();
  const budgetNum = Number(job.budget) || 0;

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface-elevated px-4 py-3 border-t border-outline">
      <div className="max-w-md mx-auto flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span className="font-headline text-headline-sm text-on-surface tabular-nums">
              {formatCurrency(budgetNum)}
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-muted leading-tight">
            Fixed Price · Payment Protected
          </span>
        </div>

        {user?.role !== 'CLIENT' && (
          <Link href={`/dashboard/jobs/${job.slug || job.id}/apply`} className="shrink-0">
            <Button
              variant="primary"
              size="md"
              className="px-5"
            >
              <span>Submit Proposal</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
