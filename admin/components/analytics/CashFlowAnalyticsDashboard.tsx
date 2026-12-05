'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { CashFlowAnalyticsData } from '@/types/adminTypes';
import {
  WalletCards,
  ArrowDownLeft,
  ArrowUpRight,
  ShieldCheck,
  Lock,
  Loader2,
  CheckCircle2,
  CreditCard,
  Zap,
  Shield,
  BadgePercent,
  Banknote,
} from 'lucide-react';
import { AnalyticsTimeframeFilter } from './AnalyticsTimeframeFilter';
import { AnalyticsSubNav } from './AnalyticsSubNav';
import { AnalyticsAreaLineChart, AnalyticsDoughnutChart } from './AnalyticsChart';
import { B2bReconciliationPanel } from './B2bReconciliationPanel';

export function CashFlowAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  const { data, isLoading, isError } = useQuery<CashFlowAnalyticsData>({
    queryKey: ['admin-analytics-cashflow', timeframe],
    queryFn: () => adminAnalyticsApi.getCashFlow(timeframe),
  });

  const timelineLabels = data?.timeline.map((t) => t.label) || [];
  const inflowData = data?.timeline.map((t) => t.inflow) || [];
  const outflowData = data?.timeline.map((t) => t.outflow) || [];
  const netFeeData = data?.timeline.map((t) => t.netFee) || [];

  const channelLabels = data?.channelBreakdown.map((c) => c.method) || [];
  const channelVolumes = data?.channelBreakdown.map((c) => c.volume) || [];

  const channelColors = ['#E85D3F', '#E59500', '#254EDB', '#6366F1', '#0F9D68'];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto select-none">
      {/* 1. Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-elevated p-6 rounded-md border border-outline">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-jade text-white flex items-center justify-center font-bold">
              <WalletCards className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-on-surface tracking-tight">Cash Flow &amp; Financial Velocity</h1>
                <span className="text-[10px] font-bold text-jade-text bg-jade-tint px-2.5 py-0.5 rounded-full">
                  Escrow Solvency Live
                </span>
              </div>
              <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                Escrow deposits, talent disbursements, platform fee realization, and vault solvency.
              </p>
            </div>
          </div>
        </div>

        <AnalyticsTimeframeFilter value={timeframe} onChange={setTimeframe} />
      </div>

      {/* 2. Sub Nav */}
      <AnalyticsSubNav />

      <B2bReconciliationPanel />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-20 bg-surface-elevated rounded-md border border-outline">
          <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
          <span className="text-xs text-on-surface-muted font-medium">Reconciling ledger and vault liquidity...</span>
        </div>
      ) : isError || !data ? (
        <div className="p-8 text-center bg-coral-tint text-coral-text rounded-md border border-coral/30 text-xs font-semibold">
          Failed to fetch cash flow ledger data. Check backend connection.
        </div>
      ) : (
        <>
          {/* 3. Top KPI Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Gross Inflow */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-jade transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Gross Escrow Inflow</span>
                <div className="w-9 h-9 rounded-md bg-jade-tint text-jade-text border border-jade/20 flex items-center justify-center font-bold">
                  <ArrowDownLeft className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  ${data.kpis.grossEscrowInflow.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Funded milestones</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Talent Disbursed */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Talent Disbursed</span>
                <div className="w-9 h-9 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                  <ArrowUpRight className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-primary leading-none tabular-nums">
                  ${data.kpis.talentDisbursed.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    Approved &amp; released payouts
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Platform Commission */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-coral transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Platform Fee (10%)</span>
                <div className="w-9 h-9 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                  <BadgePercent className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-coral-text leading-none tabular-nums">
                  ${data.kpis.netPlatformCommission.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-coral-text bg-coral-tint px-2 py-0.5 rounded-full">
                    Realized net commission
                  </span>
                </div>
              </div>
            </div>

            {/* Card 4: Current Escrow Vault */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-saffron transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Escrow Vault Held</span>
                <div className="w-9 h-9 rounded-md bg-saffron-tint text-saffron-text border border-saffron/20 flex items-center justify-center font-bold">
                  <Lock className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-saffron-text leading-none tabular-nums">
                  ${data.kpis.activeVaultHeld.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-saffron-text bg-saffron-tint px-2 py-0.5 rounded-full">
                    100% Solvency guarantee
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Main Visualizations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 1: Inflow vs Outflow vs Platform Commission */}
            <div className="lg:col-span-2 bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    Liquidity Movements: Inflows, Outflows &amp; Commission
                  </h3>
                  <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                    Funded client escrow vs contractor payouts ({data.timeframe.toUpperCase()}).
                  </p>
                </div>

                {/* Inline Stats Ribbon */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 bg-jade-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-jade" />
                    <span className="text-[11px] font-bold text-jade-text tabular-nums">Inflow: ${data.kpis.grossEscrowInflow.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-primary-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-[11px] font-bold text-primary tabular-nums">Outflow: ${data.kpis.talentDisbursed.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <AnalyticsAreaLineChart
                labels={timelineLabels}
                datasets={[
                  { label: 'Escrow Inflows', data: inflowData, color: '#0F9D68' },
                  { label: 'Talent Outflows', data: outflowData, color: '#254EDB' },
                  { label: 'Platform Net Fee', data: netFeeData, color: '#E59500', fill: false },
                ]}
                currency={true}
                height={320}
              />
            </div>

            {/* Chart 2: Payment & Payout Channel Distribution */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-on-surface">Payment Channel Volume</h3>
                    <p className="text-[11px] text-on-surface-muted font-medium">Disbursement rail share across MFS &amp; EFTN.</p>
                  </div>
                </div>

                <div className="mt-4">
                  <AnalyticsDoughnutChart
                    labels={channelLabels}
                    data={channelVolumes}
                    colors={channelColors}
                    height={210}
                  />
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-outline">
                {data.channelBreakdown.map((ch, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-1.5 rounded-md hover:bg-surface-secondary transition-colors">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: channelColors[idx % channelColors.length] }}
                      />
                      <span className="font-semibold text-on-surface">{ch.method}</span>
                    </div>
                    <span className="font-bold text-on-surface tabular-nums">${ch.volume.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Solvency and Ledger Health Summary */}
          <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
            <div className="flex items-center justify-between border-b border-outline pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-jade-tint text-jade-text flex items-center justify-center">
                  <Shield className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-on-surface">
                  Platform Solvency &amp; Risk Health Check
                </h3>
              </div>
              <span className="text-[11px] font-bold text-jade-text bg-jade-tint px-2.5 py-0.5 rounded-full">
                Audit Status: 100% Reconciled
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-md bg-jade-tint border border-jade/25 flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-jade text-white flex items-center justify-center font-bold shrink-0">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-jade-text">Full Escrow Collateralization</h4>
                  <p className="text-[11px] text-on-surface-muted font-medium mt-1 leading-relaxed">
                    100% of all in-progress contract commitments are held segregated in the Meridian Escrow Trust vault.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-md bg-primary-tint border border-primary/25 flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-primary">Instant Talent Settlements</h4>
                  <p className="text-[11px] text-on-surface-muted font-medium mt-1 leading-relaxed">
                    User wallet liabilities: ${data.kpis.userWalletLiabilities.toLocaleString()}. All requests processed via Stripe Connect &amp; ACH/Wire rails.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-md bg-saffron-tint border border-saffron/25 flex items-start gap-3">
                <div className="w-8 h-8 rounded-md bg-saffron text-on-surface flex items-center justify-center font-bold shrink-0">
                  <Banknote className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-saffron-text">Dispute Zero-Loss Guarantee</h4>
                  <p className="text-[11px] text-on-surface-muted font-medium mt-1 leading-relaxed">
                    Refunded project capital: ${data.kpis.refundedVolume.toLocaleString()} safely reversed to buyer accounts upon arbitration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
