'use client';

import React from 'react';
import { TxType } from '../types/transactionTypes';

interface TransactionsFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedNetwork: string;
  onNetworkChange: (net: string) => void;
  selectedType: TxType;
  onTypeChange: (type: TxType) => void;
  onRefresh: () => void;
}

export const TransactionsFilterBar: React.FC<TransactionsFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedType,
  onTypeChange,
  onRefresh,
}) => {
  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-4 rounded-md bg-surface-elevated border border-outline">
      <div className="relative flex-1 min-w-[260px]">
        <span
          className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted text-[18px] pointer-events-none"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by transaction ID, project, or recipient..."
          className="w-full h-10 pl-9 pr-3 bg-surface text-body-sm text-on-surface placeholder:text-on-surface-muted rounded-sm border border-outline focus:border-primary focus:outline-none focus:ring-0"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value as TxType)}
          className="h-10 bg-surface text-body-sm text-on-surface px-3 rounded-sm border border-outline focus:border-primary focus:outline-none"
        >
          <option value="ALL">All Types</option>
          <option value="MILESTONE_RELEASE">Milestone Payment</option>
          <option value="ESCROW_DEPOSIT">Protected Deposit</option>
          <option value="YIELD_HARVEST">Balance Reward</option>
          <option value="SETTLEMENT_COMPLETE">Project Completed</option>
          <option value="INITIAL_FUNDING">Initial Funding</option>
        </select>

        <button
          type="button"
          onClick={onRefresh}
          className="h-10 w-10 flex items-center justify-center bg-surface hover:bg-surface-secondary text-on-surface-muted hover:text-on-surface rounded-sm border border-outline transition-colors duration-state-change cursor-pointer"
          title="Refresh Table"
          aria-label="Refresh ledger"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cached</span>
        </button>
      </div>
    </div>
  );
};
