'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { OverviewAnalyticsData } from '@/types/adminTypes';
import {
  TrendingUp,
  DollarSign,
  Briefcase,
  Users,
  Loader2,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Wallet,
  Receipt,
} from 'lucide-react';
import { AnalyticsTimeframeFilter } from './AnalyticsTimeframeFilter';
import { AnalyticsSubNav } from './AnalyticsSubNav';
import { AnalyticsAreaLineChart, AnalyticsDoughnutChart } from './AnalyticsChart';

export function ExecutiveOverviewDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  const { data, isLoading, isError } = useQuery<OverviewAnalyticsData>({
    queryKey: ['admin-analytics-overview', timeframe],
    queryFn: () => adminAnalyticsApi.getOverview(timeframe),
  });

  const timelineLabels = data?.timeline.map((t) => t.label) || [];
  const gmvData = data?.timeline.map((t) => t.gmv) || [];
  const revenueData = data?.timeline.map((t) => t.netRevenue) || [];

  const categoryLabels = data?.categoryDistribution.map((c) => c.name) || [];
  const categoryCounts = data?.categoryDistribution.map((c) => c.jobsCount) || [];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto select-none">
      {/* 1. Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-elevated p-6 rounded-md border border-outline">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center font-bold">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-on-surface tracking-tight">Executive Market Radar</h1>
                <span className="text-[10px] font-bold text-jade-text bg-jade-tint px-2.5 py-0.5 rounded-full">
                  Real-time Telemetry
                </span>
              </div>
              <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                Cross-platform gross liquidity, contract volume, and marketplace transaction velocity.
              </p>
            </div>
          </div>
        </div>

        <AnalyticsTimeframeFilter value={timeframe} onChange={setTimeframe} />
      </div>

      {/* 2. Sub Nav */}
      <AnalyticsSubNav />

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-20 bg-surface-elevated rounded-md border border-outline">
          <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
          <span className="text-xs text-on-surface-muted font-medium">Aggregating marketplace intelligence...</span>
        </div>
      ) : isError || !data ? (
        <div className="p-8 text-center bg-coral-tint text-coral-text rounded-md border border-coral/30 text-xs font-semibold">
          Failed to fetch executive analytics. Please check backend connection.
        </div>
      ) : (
        <>
          {/* 3. Colorful KPI Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: GMV */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Gross Marketplace Volume</span>
                <div className="w-9 h-9 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                  <DollarSign className="h-4.5 w-4.5 stroke-[2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  ${data.kpis.grossVolume.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    <ArrowUpRight className="h-3 w-3" />
                    <span>100% Escrow Funded</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Net Commission */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-jade transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Net Platform Commission</span>
                <div className="w-9 h-9 rounded-md bg-jade-tint text-jade-text border border-jade/20 flex items-center justify-center font-bold">
                  <ShieldCheck className="h-4.5 w-4.5 stroke-[2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-jade-text leading-none tabular-nums">
                  ${data.kpis.netRevenue.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    Standard 10% take-rate
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Active Jobs */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Total Active Jobs</span>
                <div className="w-9 h-9 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                  <Briefcase className="h-4.5 w-4.5 stroke-[2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  {data.kpis.totalJobs.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    {data.kpis.activeContractsCount} Funded Contracts
                  </span>
                </div>
              </div>
            </div>

            {/* Card 4: Marketplace Pool */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-coral transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Marketplace Pool</span>
                <div className="w-9 h-9 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                  <Users className="h-4.5 w-4.5 stroke-[2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  {data.kpis.totalUsers.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-coral-text bg-coral-tint px-2 py-0.5 rounded-full">
                    {data.kpis.totalFreelancers} Talent
                  </span>
                  <span className="inline-flex items-center text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    {data.kpis.totalClients} Hirers
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Colorful Main Chart + Category Share */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    Gross Marketplace Volume (GMV) vs Net Revenue
                  </h3>
                  <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                    Continuous transaction trajectory across the selected timeframe ({data.timeframe.toUpperCase()}).
                  </p>
                </div>

                {/* Inline Stats Ribbon */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-primary-tint text-primary flex items-center justify-center font-bold">
                      <Wallet className="h-3 w-3" />
                    </div>
                    <span className="text-xs font-bold text-on-surface tabular-nums">
                      ${data.kpis.grossVolume.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-jade-tint text-jade-text flex items-center justify-center font-bold">
                      <Receipt className="h-3 w-3" />
                    </div>
                    <span className="text-xs font-bold text-jade-text tabular-nums">
                      ${data.kpis.netRevenue.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <AnalyticsAreaLineChart
                labels={timelineLabels}
                datasets={[
                  {
                    label: 'Gross Volume ($)',
                    data: gmvData,
                    color: '#254EDB',
                  },
                  {
                    label: 'Net Platform Fee ($)',
                    data: revenueData,
                    color: '#0F9D68',
                  },
                ]}
                currency={true}
                height={320}
              />
            </div>

            {/* Category Share */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <div className="w-8 h-8 rounded-md bg-primary-tint text-primary flex items-center justify-center font-bold">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-on-surface">Industry Domain Share</h3>
                    <p className="text-[11px] text-on-surface-muted font-medium">Job concentration across sectors.</p>
                  </div>
                </div>

                <div className="mt-4">
                  {categoryCounts.length > 0 ? (
                    <AnalyticsDoughnutChart
                      labels={categoryLabels}
                      data={categoryCounts}
                      colors={[
                        '#254EDB',
                        '#E85D3F',
                        '#0F9D68',
                        '#E59500',
                        '#6366F1',
                        '#0EA5E9',
                      ]}
                      height={240}
                    />
                  ) : (
                    <div className="h-48 flex items-center justify-center text-xs text-on-surface-muted font-medium">
                      No category distribution data for this window.
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-outline space-y-1.5">
                {data.categoryDistribution.slice(0, 4).map((c, idx) => {
                  const colors = ['bg-primary', 'bg-coral', 'bg-jade', 'bg-saffron'];
                  return (
                    <div key={c.id} className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${colors[idx % colors.length]}`} />
                        <span className="text-on-surface truncate max-w-[130px]">{c.name}</span>
                      </div>
                      <span className="text-on-surface font-bold tabular-nums">{c.jobsCount} jobs</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
