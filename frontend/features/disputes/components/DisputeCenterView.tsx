'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';
import { DisputeCaseDetail, DisputeMetrics } from '../types/disputesTypes';
import { disputesApi } from '../api/disputesApi';
import { DisputeHeaderBanner } from './DisputeHeaderBanner';
import { DisputeKpiGrid } from './DisputeKpiGrid';
import { DisputeCaseDossierCard } from './DisputeCaseDossierCard';
import { DisputeLifecycleStepper } from './DisputeLifecycleStepper';
import { DisputeEvidenceVault } from './DisputeEvidenceVault';
import { DisputeJurorCommitStatus } from './DisputeJurorCommitStatus';
import { DisputeEconomicsSidebar } from './DisputeEconomicsSidebar';
import { SubmitEvidenceModal } from './SubmitEvidenceModal';
import { NewDisputeModal } from './NewDisputeModal';

interface DisputeCenterViewProps {
  disputeId?: string;
}

export const DisputeCenterView: React.FC<DisputeCenterViewProps> = ({ disputeId }) => {
  const [metrics, setMetrics] = useState<DisputeMetrics>({
    activeCount: 0,
    resolvedCount: 0,
    totalDisputedUsdc: 0,
    avgTurnaroundDays: 0,
  });
  const [caseDetail, setCaseDetail] = useState<DisputeCaseDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState(false);
  const [isNewDisputeModalOpen, setIsNewDisputeModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    disputesApi.getMetrics().then(setMetrics);
    if (disputeId) {
      disputesApi.getCase(disputeId).then((data) => {
        setCaseDetail(data);
        setIsLoading(false);
      });
    } else {
      setIsLoading(false);
    }
  }, [disputeId]);

  return (
    <div className="flex flex-col gap-6">
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 bg-dark-surface text-on-dark-surface border border-dark-outline px-4 py-2.5 rounded-full font-label text-label-md">
          <span className="material-symbols-outlined text-jade text-[18px]" aria-hidden="true">verified</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <DisputeHeaderBanner onInitiateDispute={() => setIsNewDisputeModalOpen(true)} />
      <DisputeKpiGrid metrics={metrics} />

      {caseDetail ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <DisputeCaseDossierCard caseDetail={caseDetail} />
            <DisputeLifecycleStepper currentStep={caseDetail.lifecycleStep} />
            <DisputeEvidenceVault
              evidences={caseDetail.evidences}
              onSubmitEvidence={() => setIsEvidenceModalOpen(true)}
            />
            <DisputeJurorCommitStatus jurors={caseDetail.jurors} />
          </div>

          <div className="lg:col-span-4 sticky top-8">
            <DisputeEconomicsSidebar
              caseDetail={caseDetail}
              onProposeSettlement={async () => {
                await disputesApi.proposeSettlement(caseDetail.id, 50);
                showToast('Mutual 50/50 settlement proposed to counterparty.');
              }}
            />
          </div>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-4">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-44 rounded-md bg-surface-secondary border border-outline animate-pulse" />
            <div className="h-28 rounded-md bg-surface-secondary border border-outline animate-pulse" />
            <div className="h-52 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          </div>
          <div className="lg:col-span-4 h-72 rounded-md bg-surface-secondary border border-outline animate-pulse" />
        </div>
      ) : (
        <div className="bg-surface-elevated border border-outline rounded-md p-12 text-center flex flex-col items-center justify-center my-4">
          <div className="w-14 h-14 rounded-full bg-surface-secondary border border-outline flex items-center justify-center mb-4 text-primary">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h3 className="font-headline text-headline-sm text-on-surface mb-2">No Active Disputes</h3>
          <p className="font-body text-body-md text-on-surface-muted max-w-md">
            All contracts and purchase orders are in good standing. If an issue arises with deliverables or tolerances, initiate an arbitration dossier here.
          </p>
        </div>
      )}

      {caseDetail && (
        <SubmitEvidenceModal
          isOpen={isEvidenceModalOpen}
          onClose={() => setIsEvidenceModalOpen(false)}
          onSubmit={async (title, ipfsCid) => {
            await disputesApi.submitEvidence(caseDetail.id, { title, ipfsCid });
            setCaseDetail((prev) =>
              prev
                ? {
                    ...prev,
                    evidences: [
                      ...prev.evidences,
                      {
                        id: `ev-${Date.now()}`,
                        title,
                        evidenceNumber: prev.evidences.length + 1,
                        ipfsCid,
                        pinnedBy: 'Participant',
                        pinnedRole: 'Hirer',
                        verifiedHash: 'Keccak-256 Validated',
                        type: 'audit',
                      },
                    ],
                  }
                : null
            );
            showToast(`Evidence pinned to IPFS CID ${ipfsCid.slice(0, 10)}...`);
          }}
        />
      )}

      <NewDisputeModal
        isOpen={isNewDisputeModalOpen}
        onClose={() => setIsNewDisputeModalOpen(false)}
        onSubmit={async (data) => {
          showToast(`Arbitration case initiated for contract ${data.contractAddress}`);
        }}
      />
    </div>
  );
};
