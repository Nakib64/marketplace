'use client';

import React from 'react';
import { DisputeCaseDetail } from '../types/disputesTypes';

interface DisputeEconomicsSidebarProps {
  caseDetail: DisputeCaseDetail;
  onProposeSettlement: () => void;
}

export const DisputeEconomicsSidebar: React.FC<DisputeEconomicsSidebarProps> = ({
  caseDetail,
  onProposeSettlement,
}) => {
  return (
    <aside className="flex flex-col gap-4">
      <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-outline pb-3">
          <h3 className="font-headline text-headline-sm text-on-surface">Case Economics</h3>
          <span className="px-2.5 py-0.5 rounded-full bg-saffron-tint text-saffron-text font-label text-label-md">
            In Mediation
          </span>
        </div>

        <div className="flex flex-col gap-2.5 bg-surface-secondary p-4 rounded-sm border border-outline tabular-nums">
          <div className="flex items-center justify-between font-body text-body-sm">
            <span className="text-on-surface-muted">Arbitration Stake</span>
            <span className="text-on-surface font-semibold">
              ${caseDetail.surchargeUsdc ? (caseDetail.surchargeUsdc * 25).toLocaleString() : '250'} USD
            </span>
          </div>
          <div className="flex items-center justify-between font-body text-body-sm">
            <span className="text-on-surface-muted">Resolution Fee</span>
            <span className="text-jade-text font-semibold">$0 (Covered)</span>
          </div>
          <div className="pt-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-label text-label-sm">
              <span className="text-on-surface-muted">PROGRESS</span>
              <span className="text-primary">Evidence Review</span>
            </div>
            <div className="w-full bg-surface-elevated rounded-full h-1.5 overflow-hidden border border-outline">
              <div className="bg-primary h-full w-2/3" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col gap-3">
        <h3 className="font-title text-title-md text-on-surface border-b border-outline pb-2">
          Potential Rulings
        </h3>
        <div className="flex flex-col gap-2">
          <div className="bg-surface-secondary p-3 rounded-sm border border-outline">
            <span className="font-label text-label-md text-on-surface block">Outcome 1: Full Buyer Refund</span>
            <span className="font-body text-body-sm text-on-surface-muted">Release frozen funds back to buyer escrow.</span>
          </div>
          <div className="bg-surface-secondary p-3 rounded-sm border border-outline">
            <span className="font-label text-label-md text-on-surface block">Outcome 2: Release to Supplier</span>
            <span className="font-body text-body-sm text-on-surface-muted">Disburse funds upon conforming tolerance verification.</span>
          </div>
          <div className="bg-surface-secondary p-3 rounded-sm border border-outline">
            <span className="font-label text-label-md text-on-surface block">Outcome 3: Split Settlement</span>
            <span className="font-body text-body-sm text-on-surface-muted">Proportional 50/50 or discounted unit adjustment.</span>
          </div>
        </div>
      </div>

      <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col gap-3">
        <button
          type="button"
          onClick={onProposeSettlement}
          className="w-full py-2.5 px-4 rounded-full bg-dark-surface text-on-dark-surface hover:bg-primary font-label text-label-md transition-colors duration-state-change cursor-pointer"
        >
          Propose Mutual 50/50 Settlement
        </button>
        <p className="font-body text-body-sm text-on-surface-muted flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">shield</span>
          Funds remain locked inside escrow until resolution verdict.
        </p>
      </div>
    </aside>
  );
};
