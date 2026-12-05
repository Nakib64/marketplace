import React from 'react';
import { DisputeMetrics } from '../types/disputesTypes';

interface DisputeKpiGridProps {
  metrics: DisputeMetrics;
}

export const DisputeKpiGrid: React.FC<DisputeKpiGridProps> = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">ACTIVE CASES</span>
        <span className="font-headline text-headline-md text-coral-text">{metrics.activeCount} In Review</span>
        <span className="font-body text-body-sm text-on-surface-muted">Support mediation active</span>
      </div>

      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">RESOLVED CASES</span>
        <span className="font-headline text-headline-md text-jade-text">{metrics.resolvedCount} Resolved</span>
        <span className="font-body text-body-sm text-on-surface-muted">100% settled in escrow</span>
      </div>

      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">VALUE IN REVIEW</span>
        <span className="font-headline text-headline-md text-on-surface">
          ${metrics.totalDisputedUsdc.toLocaleString()}
        </span>
        <span className="font-body text-body-sm text-on-surface-muted">Escrow frozen until ruling</span>
      </div>

      <div className="p-5 rounded-md bg-surface-elevated border border-outline flex flex-col gap-1">
        <span className="font-label text-label-sm uppercase text-on-surface-muted">AVG TURNAROUND</span>
        <span className="font-headline text-headline-md text-primary">{metrics.avgTurnaroundDays} Days</span>
        <span className="font-body text-body-sm text-on-surface-muted">Resolution SLA window</span>
      </div>
    </div>
  );
};
