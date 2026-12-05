import React from 'react';
import { cn } from '@/lib/utils';

interface DisputeLifecycleStepperProps {
  currentStep?: number;
}

export const DisputeLifecycleStepper: React.FC<DisputeLifecycleStepperProps> = ({ currentStep = 3 }) => {
  const steps = [
    { num: 1, title: '1. Dispute Raised', date: 'Stage 01', desc: 'Escrow frozen; arbitration claim filed.' },
    { num: 2, title: '2. Evidence Period', date: 'Stage 02', desc: 'Lab & challan proofs pinned on IPFS.' },
    { num: 3, title: '3. Arbitrator Review', date: 'Stage 03', desc: 'Independent review of submitted rebuttal.' },
    { num: 4, title: '4. Verdict & Split', date: 'Stage 04', desc: 'Final ruling & escrow settlement.' },
  ];

  return (
    <div className="bg-surface-elevated rounded-md p-6 border border-outline flex flex-col gap-4">
      <div className="flex items-center justify-between pb-3 border-b border-outline">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">linear_scale</span>
          <h3 className="font-headline text-headline-sm text-on-surface">Arbitration Protocol Lifecycle</h3>
        </div>
        <span className="font-label text-label-md text-on-surface-muted tabular-nums">
          Stage {currentStep} of 4
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((step) => {
          const isDone = step.num < currentStep;
          const isActive = step.num === currentStep;
          return (
            <div
              key={step.num}
              className={cn(
                'rounded-sm p-4 flex flex-col gap-2 border',
                isActive
                  ? 'bg-surface border-primary'
                  : isDone
                    ? 'bg-surface-secondary border-outline'
                    : 'bg-surface border-outline opacity-60'
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center font-label text-label-md',
                    isActive
                      ? 'bg-primary text-on-primary'
                      : isDone
                        ? 'bg-jade-tint text-jade-text'
                        : 'bg-surface-secondary text-on-surface-muted'
                  )}
                >
                  {isDone ? '✓' : step.num}
                </span>
                <span className={cn('font-label text-label-sm', isActive ? 'text-primary' : 'text-on-surface-muted')}>
                  {step.date}
                </span>
              </div>
              <span className="font-title text-title-md text-on-surface">{step.title}</span>
              <span className="font-body text-body-sm text-on-surface-muted leading-tight">{step.desc}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
