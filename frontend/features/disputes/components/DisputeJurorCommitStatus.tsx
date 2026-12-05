import React from 'react';
import { cn } from '@/lib/utils';
import { DisputeJurorCommit } from '../types/disputesTypes';

interface DisputeJurorCommitStatusProps {
  jurors: DisputeJurorCommit[];
}

export const DisputeJurorCommitStatus: React.FC<DisputeJurorCommitStatusProps> = ({ jurors }) => {
  return (
    <div className="bg-surface-elevated rounded-md p-6 border border-outline flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline">
        <div>
          <h3 className="font-headline text-headline-sm text-on-surface">Arbitrator Quorum Status</h3>
          <p className="font-body text-body-sm text-on-surface-muted">
            Sealed evaluation prevents pre-verdict collusion across drawn specialists
          </p>
        </div>
        <span className="font-label text-label-md text-primary">Round 1 (3 Arbitrators)</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 tabular-nums">
        {jurors.map((juror) => (
          <div
            key={juror.jurorNumber}
            className="bg-surface-secondary rounded-sm p-3.5 flex flex-col gap-2 border border-outline"
          >
            <div className="flex items-center justify-between">
              <span className="font-title text-title-md text-on-surface">Arbitrator #{juror.jurorNumber}</span>
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full font-label text-label-sm',
                  juror.status === 'COMMITTED'
                    ? 'bg-jade-tint text-jade-text'
                    : 'bg-surface-elevated border border-outline text-on-surface-muted'
                )}
              >
                {juror.status === 'COMMITTED' ? 'Committed' : 'Pending'}
              </span>
            </div>

            <div className="p-2 rounded-sm bg-surface-elevated border border-outline font-body text-body-sm text-on-surface-muted truncate">
              {juror.hash || 'Pending commit window'}
            </div>

            <div className="flex items-center justify-between font-body text-body-sm text-on-surface-muted">
              <span>Stake: {juror.stakePnk}</span>
              <span className="text-primary">{juror.status === 'COMMITTED' ? 'Verified' : juror.timeRemaining}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
