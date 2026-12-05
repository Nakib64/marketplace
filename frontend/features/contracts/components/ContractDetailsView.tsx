'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileText, ArrowLeft, Star } from 'lucide-react';
import { toast } from 'sonner';
import { ContractDetail, WorkSubmissionPayload, ReviewResponse, mapBackendContract } from '../types/contractsTypes';
import { contractsApi } from '../api/contractsApi';
import { ContractDetailsHeader } from './ContractDetailsHeader';
import { ContractOverviewCard } from './ContractOverviewCard';
import { ContractMilestoneTimeline } from './ContractMilestoneTimeline';
import { ContractWorkSubmissionForm } from './ContractWorkSubmissionForm';
import { ContractAuditTrailCard } from './ContractAuditTrailCard';
import { ContractVaultSidebar } from './ContractVaultSidebar';
import { ContractExtensionModal } from './ContractExtensionModal';
import { DoubleBlindReviewModal } from './DoubleBlindReviewModal';
import { useAuthStore } from '@/stores/useAuthStore';
import { Button } from '@/components/ui/Button';

interface ContractDetailsViewProps {
  contractId: string;
}

export const ContractDetailsView: React.FC<ContractDetailsViewProps> = ({ contractId }) => {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [contract, setContract] = useState<ContractDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExtensionModalOpen, setIsExtensionModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  const fetchReviews = () => {
    contractsApi.getContractReviews(contractId)
      .then((data) => {
        if (Array.isArray(data)) setReviews(data);
      })
      .catch(() => setReviews([]));
  };

  useEffect(() => {
    let isMounted = true;
    contractsApi.getContract(contractId)
      .then((data) => {
        if (isMounted && data) {
          setContract(mapBackendContract(data));
        }
      })
      .catch(() => {
        if (isMounted) setContract(null);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    fetchReviews();
    return () => { isMounted = false; };
  }, [contractId]);

  const handleWorkSubmit = async (payload: WorkSubmissionPayload) => {
    setIsSubmitting(true);
    try {
      await contractsApi.submitWork(contractId, payload);
      setContract((prev) => (prev ? { ...prev, status: 'PENDING_APPROVAL' } : null));
      toast.success('Milestone deliverables submitted successfully! Hirer notified.');
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } } };
      const msg = errorObj.response?.data?.message || 'Failed to submit milestone deliverable.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-surface px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-10 bg-surface-container rounded-lg w-1/3" />
          <div className="h-64 bg-surface-container rounded-2xl" />
        </div>
      </main>
    );
  }

  if (!contract) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center text-primary mb-4 border border-outline-variant/30">
          <FileText className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-on-surface mb-2">Contract Not Found</h1>
        <p className="text-sm text-on-surface-variant max-w-md mb-6">
          The requested contract workspace could not be located or you do not have permission to view it.
        </p>
        <Link href="/dashboard/wallet">
          <Button variant="primary" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Escrow Vaults</span>
          </Button>
        </Link>
      </main>
    );
  }

  const isClient = user?.id === contract.clientId || user?.role === 'CLIENT';

  return (
    <main className="min-h-screen bg-surface px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <ContractDetailsHeader
          contractId={contract.id}
          contractAddress={contract.contractAddress}
          title={contract.title}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-6">
            <ContractOverviewCard contract={contract} />
            <ContractMilestoneTimeline milestones={contract.milestones} />
            
            {contract.status === 'COMPLETED' ? (
              <div className="flex flex-col gap-4">
                <div className="bg-surface-container-low border border-primary/30 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-[28px]">verified</span>
                    <div>
                      <h3 className="text-sm font-bold text-on-surface">Contract Successfully Completed</h3>
                      <p className="text-xs text-on-surface-variant">All project milestone funds have been completed and released.</p>
                    </div>
                  </div>
                  {!reviews.some((r) => r.reviewerId === user?.id) ? (
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(true)}
                      className="px-4 py-2 bg-primary hover:bg-primary-container text-on-primary text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">rate_review</span>
                      <span>Submit Double-Blind Review</span>
                    </button>
                  ) : !(reviews.length >= 2 && reviews.every((r) => r.status === 'PUBLISHED')) ? (
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-xs font-semibold">
                      <span className="material-symbols-outlined text-[16px]">lock</span>
                      <span>Your Review is Sealed (Awaiting Counterpart)</span>
                    </div>
                  ) : null}
                </div>

                {reviews.length >= 2 && reviews.every((r) => r.status === 'PUBLISHED') && (
                  <div className="bg-surface-elevated border border-jade/30 rounded-md p-6 flex flex-col gap-5">
                    <div className="flex items-center justify-between border-b border-outline pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-jade-text text-[22px]" aria-hidden="true">verified_user</span>
                        <div>
                          <h4 className="font-title text-title-md text-on-surface">Double-Blind Reviews Published</h4>
                          <p className="font-body text-body-sm text-on-surface-muted">Both parties completed reviews independently with zero retaliation.</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-jade-tint text-jade-text font-label text-label-md uppercase">
                        Mutual 5.0 ★
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reviews.map((rev) => {
                        const isReviewerClient = rev.reviewerId === contract.clientId;
                        return (
                          <div key={rev.id} className="bg-surface-secondary p-4 rounded-sm border border-outline flex flex-col justify-between gap-3">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-title text-title-md text-on-surface">
                                  {isReviewerClient ? 'Client Review (Hirer)' : 'Specialist Review'}
                                </span>
                                <div className="flex items-center gap-0.5">
                                  {[...Array(rev.rating)].map((_, i) => (
                                    <Star key={i} className="w-3.5 h-3.5 fill-saffron text-saffron" />
                                  ))}
                                </div>
                              </div>
                              <p className="font-body text-body-sm text-on-surface-muted italic leading-relaxed">
                                &ldquo;{rev.feedback}&rdquo;
                              </p>
                            </div>
                            <div className="font-label text-label-sm text-on-surface-muted pt-2 border-t border-outline flex items-center justify-between">
                              <span>Verified Double-Blind Feedback</span>
                              <span>Published</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : contract.status === 'PENDING_APPROVAL' ? (
              isClient ? (
                /* Client inspection & approval action card */
                <div className="bg-surface-elevated border-2 border-primary rounded-md p-6 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-sm bg-surface-secondary text-primary flex items-center justify-center shrink-0 border border-outline">
                        <span className="material-symbols-outlined text-[26px]" aria-hidden="true">fact_check</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-title text-title-lg text-on-surface">Milestone Deliverables Submitted for Review</h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-saffron-tint text-saffron-text font-label text-label-md">Action Required</span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-muted leading-relaxed">
                          Work deliverables have been submitted for inspection. Review the artifacts and release the protected escrow payment.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline">
                    <div className="flex items-center gap-2 font-body text-body-sm text-on-surface-muted">
                      <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">schedule</span>
                      <span>48h Review SLA Window active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/contracts/${contract.id}/review`}
                        className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">verified</span>
                        <span>Review Deliverables &amp; Release Payment</span>
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                /* Freelancer waiting state */
                <div className="bg-surface-elevated border border-outline rounded-md p-6 flex flex-col gap-3">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-sm bg-surface-secondary text-primary flex items-center justify-center shrink-0 border border-outline">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">hourglass_top</span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">Deliverables Submitted — Awaiting Client Approval</h3>
                      <p className="font-body text-body-sm text-on-surface-muted mt-1 leading-relaxed">
                        Your deliverable is in review. Funds will be credited directly to your wallet upon client approval.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline">
                    <button
                      type="button"
                      onClick={() => router.push(`/dashboard/messages?contractId=${contract.id}`)}
                      className="px-4 py-2 rounded-full bg-surface-secondary hover:border-outline-strong text-on-surface font-label text-label-md transition-colors flex items-center gap-1.5 border border-outline cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">chat</span>
                      <span>Message Hirer</span>
                    </button>
                  </div>
                </div>
              )
            ) : contract.status === 'DISPUTED' ? (
              <div className="bg-surface-elevated border border-saffron/40 rounded-md p-6 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-saffron-text text-[26px]" aria-hidden="true">gavel</span>
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">Contract Under Dispute Resolution</h3>
                    <p className="font-body text-body-sm text-on-surface-muted">Arbitration has been initiated. MERIDIAN arbitrators are reviewing deliverables.</p>
                  </div>
                </div>
              </div>
            ) : isClient ? (
              /* Client in-progress waiting state */
              <div className="bg-surface-elevated border border-outline rounded-md p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-sm bg-surface-secondary text-primary flex items-center justify-center shrink-0 border border-outline">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">motion_photos_on</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-title text-title-md text-on-surface">Specialist is Actively Working</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-jade-tint text-jade-text font-label text-label-md">100% Escrow Protected</span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-muted mt-1 leading-relaxed">
                        Funds are held safely in escrow. You will be notified when deliverables are ready for inspection.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push(`/dashboard/messages?contractId=${contract.id}`)}
                    className="px-4 py-2 rounded-full bg-surface-secondary hover:border-outline-strong text-on-surface font-label text-label-md transition-colors flex items-center gap-1.5 border border-outline shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">chat</span>
                    <span>Open Workroom Chat</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Freelancer active work submission form */
              <ContractWorkSubmissionForm
                onSubmit={handleWorkSubmit}
                onRequestExtension={() => setIsExtensionModalOpen(true)}
                isSubmitting={isSubmitting}
              />
            )}

            <ContractAuditTrailCard />
          </div>

          <aside className="lg:col-span-4 sticky top-20">
            <ContractVaultSidebar
              contract={contract}
              onMessageHirer={() => router.push(`/messages?contractId=${contract.id}`)}
            />
          </aside>
        </div>
      </div>

      <ContractExtensionModal
        isOpen={isExtensionModalOpen}
        onClose={() => setIsExtensionModalOpen(false)}
        onSubmit={(days, reason) => {
          toast.success(`Extension proposal submitted: +${days} days (${reason})`);
        }}
      />

      <DoubleBlindReviewModal
        isOpen={isReviewModalOpen}
        contractId={contract.id}
        counterPartyName={isClient ? 'the freelancer' : contract.clientName}
        onClose={() => setIsReviewModalOpen(false)}
        onSuccess={fetchReviews}
      />
    </main>
  );
};
