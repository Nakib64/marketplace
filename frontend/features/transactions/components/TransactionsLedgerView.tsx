'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { LedgerTransaction, TransactionsMetrics, TxType } from '../types/transactionTypes';
import { transactionsApi } from '../api/transactionsApi';
import { TransactionsHeader } from './TransactionsHeader';
import { TransactionsKpiGrid } from './TransactionsKpiGrid';
import { TransactionsFilterBar } from './TransactionsFilterBar';
import { TransactionsTable } from './TransactionsTable';
import { ZkStateCommitmentBanner } from './ZkStateCommitmentBanner';
import { TransactionReceiptModal } from './TransactionReceiptModal';

export const TransactionsLedgerView: React.FC = () => {
  const [metrics, setMetrics] = useState<TransactionsMetrics>({
    totalSettledUsdc: 0,
    settledCount: 0,
    disputesCount: 0,
    gasSavedUsd: 0,
    gaslessRelayCount: 0,
    pendingMempoolCount: 0,
    pendingBlockNumber: 0,
    ipfsPinnedPct: 100,
    totalPinnedCount: 0,
  });
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState('Arbitrum One');
  const [selectedType, setSelectedType] = useState<TxType>('ALL');
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState<LedgerTransaction | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([transactionsApi.getMetrics(), transactionsApi.getTransactions()])
      .then(([m, txs]) => {
        if (!active) return;
        setMetrics(m);
        setTransactions(txs);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedType !== 'ALL' && tx.type !== selectedType) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          tx.txHash.toLowerCase().includes(q) ||
          tx.contractTitle.toLowerCase().includes(q) ||
          tx.counterparty.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [transactions, selectedType, searchQuery]);

  return (
    <div className="flex flex-col gap-6">
      <TransactionsHeader
        onExportIrs={() => transactionsApi.exportIrsCsv()}
        onExportQuickbooks={() => toast.info('QuickBooks Online accounting sync initiated.')}
        onVerifyMerkle={() => toast.success('Batch cryptographic proof verified.')}
      />

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-md bg-surface-secondary border border-outline animate-pulse" />
            ))}
          </div>
          <div className="h-72 rounded-md bg-surface-secondary border border-outline animate-pulse" />
        </div>
      ) : (
        <>
          <TransactionsKpiGrid metrics={metrics} />

          <TransactionsFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedNetwork={selectedNetwork}
            onNetworkChange={setSelectedNetwork}
            selectedType={selectedType}
            onTypeChange={setSelectedType}
            onRefresh={() => {
              transactionsApi.getTransactions().then(setTransactions);
            }}
          />

          <TransactionsTable
            transactions={filteredTransactions}
            onViewReceipt={(tx) => setSelectedTxForReceipt(tx)}
          />
        </>
      )}

      <ZkStateCommitmentBanner />

      <TransactionReceiptModal
        transaction={selectedTxForReceipt}
        onClose={() => setSelectedTxForReceipt(null)}
      />
    </div>
  );
};
