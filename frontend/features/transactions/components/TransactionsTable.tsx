'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { LedgerTransaction } from '../types/transactionTypes';

interface TransactionsTableProps {
  transactions: LedgerTransaction[];
  onViewReceipt: (tx: LedgerTransaction) => void;
}

export const TransactionsTable: React.FC<TransactionsTableProps> = ({
  transactions,
  onViewReceipt,
}) => {
  return (
    <div className="rounded-md bg-surface-elevated border border-outline overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[780px]">
        <thead>
          <tr className="border-b border-outline bg-surface-secondary text-on-surface-muted">
            <th className="p-4"><span className="font-label text-label-sm uppercase">Date</span></th>
            <th className="p-4"><span className="font-label text-label-sm uppercase">Type</span></th>
            <th className="p-4"><span className="font-label text-label-sm uppercase">Project &amp; Party</span></th>
            <th className="p-4 text-right"><span className="font-label text-label-sm uppercase">Amount</span></th>
            <th className="p-4"><span className="font-label text-label-sm uppercase">Method</span></th>
            <th className="p-4"><span className="font-label text-label-sm uppercase">Status</span></th>
            <th className="p-4 text-right"><span className="font-label text-label-sm uppercase">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline tabular-nums">
          {transactions.map((tx) => (
            <tr key={tx.id} className="hover:bg-surface-secondary/50 transition-colors duration-state-change">
              <td className="p-4 whitespace-nowrap font-body text-body-sm text-on-surface">
                {tx.timestamp}
              </td>
              <td className="p-4 whitespace-nowrap">
                <span className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface">
                  <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">
                    {tx.typeIcon}
                  </span>
                  {tx.typeLabel}
                </span>
              </td>
              <td className="p-4">
                <div className="flex flex-col max-w-[240px]">
                  <span className="font-body text-body-sm text-on-surface truncate">{tx.contractTitle}</span>
                  <span className="font-body text-body-sm text-on-surface-muted truncate">{tx.counterparty}</span>
                </div>
              </td>
              <td className="p-4 text-right whitespace-nowrap">
                <span className={cn('font-title text-title-md', tx.isCredit ? 'text-jade-text' : 'text-on-surface')}>
                  {tx.isCredit ? '+' : '-'}${tx.amount.toLocaleString()}
                </span>
                <span className="block font-label text-label-sm text-on-surface-muted">
                  {tx.currency === 'USDC' ? 'USD' : tx.currency || 'USD'}
                </span>
              </td>
              <td className="p-4 whitespace-nowrap font-body text-body-sm text-on-surface-muted">
                {tx.network}
              </td>
              <td className="p-4 whitespace-nowrap">
                <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-jade-tint text-jade-text">
                  Confirmed
                </span>
              </td>
              <td className="p-4 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onViewReceipt(tx)}
                  className="font-label text-label-md text-primary hover:underline cursor-pointer"
                >
                  Receipt &amp; IPFS
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
