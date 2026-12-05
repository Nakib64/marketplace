'use client';

import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/useAuthStore';
import { contractsApi } from '@/features/contracts/api/contractsApi';
import { walletApi } from '@/features/wallet/api/walletApi';
import { RawBackendContract } from '@/features/contracts/types/contractsTypes';

interface FreelancerKpiGridProps {
  onWithdrawClick?: () => void;
}

export const FreelancerKpiGrid: React.FC<FreelancerKpiGridProps> = ({ onWithdrawClick }) => {
  const user = useAuthStore((state) => state.user);

  const { data: rawContracts = [] } = useQuery({
    queryKey: ['user-contracts'],
    queryFn: () => contractsApi.getUserContracts(),
    staleTime: 30_000,
  });

  const { data: walletData } = useQuery({
    queryKey: ['wallet-balance'],
    queryFn: () => walletApi.getWalletBalance().catch(() => ({ walletBalance: 0 })),
    staleTime: 30_000,
  });

  const contracts = rawContracts as unknown as RawBackendContract[];

  const stats = useMemo(() => {
    const inProgressContracts = contracts.filter((c) => c.status === 'FUNDED' || c.status === 'PENDING_APPROVAL');
    const inProgressAmount = inProgressContracts.reduce((acc, c) => acc + Number(c.escrowAmount || c.amount || 0), 0);
    const completedCount = contracts.filter((c) => c.status === 'COMPLETED').length;
    const walletBalance = Number(walletData?.walletBalance || 0);
    const rating = user?.freelancerProfile?.rating ? Number(user.freelancerProfile.rating).toFixed(1) : '5.0';

    return {
      inProgressCount: inProgressContracts.length,
      inProgressAmount,
      completedCount,
      walletBalance,
      rating,
      totalReviews: user?.freelancerProfile?.totalReviews || 0,
    };
  }, [contracts, user, walletData]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">In Active Escrow</span>
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">hourglass_top</span>
        </div>
        <div>
          <div className="font-headline text-headline-md text-primary">
            ${stats.inProgressAmount.toLocaleString()}
          </div>
          <div className="font-body text-body-sm text-on-surface-muted mt-1">
            {stats.inProgressCount} Active Contracts
          </div>
        </div>
      </div>

      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Wallet Balance</span>
          <span className="w-2 h-2 rounded-full bg-jade" />
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <div className="font-headline text-headline-md text-on-surface">
              ${stats.walletBalance.toLocaleString()}
            </div>
            <div className="font-body text-body-sm text-on-surface-muted mt-1">Ready for payout</div>
          </div>
          <button
            type="button"
            onClick={onWithdrawClick || (() => toast.info('Open withdrawal modal in wallet section.'))}
            className="px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md rounded-full transition-colors cursor-pointer shrink-0"
          >
            Withdraw
          </button>
        </div>
      </div>

      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Completed Projects</span>
          <span className="material-symbols-outlined text-[18px] text-jade-text" aria-hidden="true">check_circle</span>
        </div>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-headline text-headline-md text-on-surface">{stats.completedCount}</span>
            <span className="font-label text-label-md text-jade-text">100% Escrow Settled</span>
          </div>
          <div className="font-body text-body-sm text-on-surface-muted mt-1">Verified work history</div>
        </div>
      </div>

      <div className="bg-surface-elevated border border-outline rounded-md p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-sm uppercase text-on-surface-muted">Client Rating</span>
          <div className="flex items-center gap-0.5 text-saffron">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">star</span>
            <span className="font-label text-label-md text-on-surface">{stats.rating}</span>
          </div>
        </div>
        <div>
          <div className="font-headline text-headline-md text-on-surface">
            {stats.rating} <span className="font-body text-body-sm text-on-surface-muted">/ 5.0</span>
          </div>
          <div className="font-body text-body-sm text-on-surface-muted mt-1">
            {stats.totalReviews > 0 ? `Based on ${stats.totalReviews} reviews` : 'New verified specialist'}
          </div>
        </div>
      </div>
    </div>
  );
};
