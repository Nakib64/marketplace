import React from 'react';
import { DisputeCaseDetail } from '../types/disputesTypes';

interface DisputeCaseDossierCardProps {
  caseDetail: DisputeCaseDetail;
}

export const DisputeCaseDossierCard: React.FC<DisputeCaseDossierCardProps> = ({ caseDetail }) => {
  return (
    <div className="bg-surface-elevated rounded-md p-6 border border-outline flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-surface-secondary rounded-sm border border-outline">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-elevated flex items-center justify-center shrink-0 border border-outline">
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">balance</span>
          </div>
          <div className="flex flex-col">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">Case Reference</span>
            <span className="font-title text-title-md text-on-surface tabular-nums">
              {caseDetail.docketId} · Case {caseDetail.caseNumber}
            </span>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-coral-tint text-coral-text font-label text-label-md w-fit">
          {caseDetail.roundText}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <h2 className="font-headline text-headline-sm text-on-surface">{caseDetail.title}</h2>
        <p className="font-body text-body-md text-on-surface-muted leading-relaxed">{caseDetail.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-secondary rounded-sm p-3.5 flex flex-col gap-1 border border-outline">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Contract Title</span>
          <span className="font-title text-title-md text-on-surface truncate">{caseDetail.contractTitle}</span>
          <span className="font-body text-body-sm text-on-surface-muted">{caseDetail.auditPhase}</span>
        </div>

        <div className="bg-surface-secondary rounded-sm p-3.5 flex flex-col gap-1 border border-outline">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Parties Involved</span>
          <div className="flex items-center gap-1.5 font-body text-body-sm truncate">
            <span className="text-on-surface font-semibold truncate">{caseDetail.hirerName}</span>
            <span className="text-on-surface-muted">vs</span>
            <span className="text-primary truncate font-semibold">{caseDetail.contractorName}</span>
          </div>
        </div>

        <div className="bg-surface-secondary rounded-sm p-3.5 flex flex-col gap-1 border border-outline tabular-nums">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Disputed Amount</span>
          <span className="font-title text-title-lg text-on-surface">
            ${caseDetail.claimedValue.toLocaleString()} {caseDetail.currency}
          </span>
          <span className="font-label text-label-md text-coral-text flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">lock</span> Held in Escrow
          </span>
        </div>
      </div>
    </div>
  );
};
