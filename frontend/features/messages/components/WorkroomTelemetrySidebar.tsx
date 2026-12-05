'use client';

import React from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { WorkroomEscrowContext } from '../types/messageTypes';

interface WorkroomTelemetrySidebarProps {
  context: WorkroomEscrowContext;
  contractId: string;
}

export const WorkroomTelemetrySidebar: React.FC<WorkroomTelemetrySidebarProps> = ({
  context,
  contractId,
}) => {
  return (
    <aside className="w-full md:w-[290px] lg:w-[300px] shrink-0 bg-surface-elevated flex flex-col justify-between overflow-y-auto">
      <div className="p-4 flex flex-col gap-4">
        {/* Project Funds & Status */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-on-surface">Project Funds</span>
            <span className="px-2 py-0.5 rounded-full bg-jade-tint text-jade-text font-label text-label-md">
              Protected
            </span>
          </div>
          <div className="p-3.5 rounded-sm bg-surface-secondary flex flex-col gap-2 border border-outline tabular-nums">
            <span className="font-body text-body-sm text-on-surface-muted">{context.milestoneTitle}</span>
            <div className="flex items-baseline justify-between">
              <span className="font-headline text-headline-sm text-on-surface">
                ${context.lockedAmount.toLocaleString()}
              </span>
              <span className="font-label text-label-sm text-on-surface-muted">{context.currency}</span>
            </div>
            <div className="w-full h-1.5 bg-surface-elevated rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full w-1/2" />
            </div>
            <div className="flex items-center justify-between text-on-surface-muted font-body text-body-sm">
              <span>Paid: ${context.releasedAmount.toLocaleString()}</span>
              <span>Rem: ${context.remainingAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Review Period */}
        <div className="p-3.5 rounded-sm bg-surface-secondary flex flex-col gap-1 border border-outline">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">Review Window</span>
            <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">timer</span>
          </div>
          <span className="font-title text-title-md text-on-surface">{context.slaGraceRemaining}</span>
          <p className="font-body text-body-sm text-on-surface-muted leading-tight">
            Auto-approved when review window ends unless changes are requested.
          </p>
        </div>

        {/* Contract Actions */}
        <div className="flex flex-col gap-2">
          <Link
            href={`/dashboard/contracts/${contractId}/review`}
            className="w-full py-2.5 px-4 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors duration-state-change flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
            <span>Review &amp; Approve</span>
          </Link>
          <Link
            href={`/dashboard/contracts/${contractId}`}
            className="w-full py-2 px-4 rounded-full bg-surface-elevated hover:border-outline-strong text-on-surface border border-outline font-label text-label-md transition-colors duration-state-change flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">description</span>
            <span>View Milestones</span>
          </Link>
        </div>

        {/* Deliverable Files */}
        <div className="flex flex-col gap-2 pt-2 border-t border-outline">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">Deliverables</span>
            <span className="font-label text-label-md text-on-surface-muted tabular-nums">
              {context.artifacts.length} Files
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            {context.artifacts.map((art, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => toast.info(`Opening deliverable: ${art.title}`)}
                className="p-2 rounded-sm bg-surface-secondary hover:border-outline-strong cursor-pointer flex items-center justify-between font-body text-body-sm text-on-surface transition-colors border border-outline"
              >
                <span className="truncate">{art.title}</span>
                <span className="material-symbols-outlined text-on-surface-muted text-[14px]" aria-hidden="true">arrow_outward</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-3.5 bg-surface-secondary border-t border-outline flex items-center justify-between font-body text-body-sm text-on-surface-muted">
        <span className="font-label text-on-surface">Escrow Protection</span>
        <span className="material-symbols-outlined text-[16px] text-jade-text" aria-hidden="true">shield</span>
      </div>
    </aside>
  );
};
