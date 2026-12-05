'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { ProposalAnalyticsData } from '@/types/adminTypes';
import {
  FileText,
  CheckCircle2,
  Percent,
  DollarSign,
  AlertTriangle,
  Loader2,
  TrendingUp,
  Scale,
  Award,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AnalyticsTimeframeFilter } from './AnalyticsTimeframeFilter';
import { AnalyticsSubNav } from './AnalyticsSubNav';
import { AnalyticsAreaLineChart, AnalyticsBarChart, AnalyticsDoughnutChart } from './AnalyticsChart';

export function ProposalAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  const { data, isLoading, isError } = useQuery<ProposalAnalyticsData>({
    queryKey: ['admin-analytics-proposals', timeframe],
    queryFn: () => adminAnalyticsApi.getProposals(timeframe),
  });

  const timelineLabels = data?.timeline.map((t) => t.label) || [];
  const submittedData = data?.timeline.map((t) => t.submitted) || [];
  const acceptedData = data?.timeline.map((t) => t.accepted) || [];

  const ratioLabels = data?.bidRatioDistribution.map((r) => r.label) || [];
  const ratioCounts = data?.bidRatioDistribution.map((r) => r.count) || [];

  const statusLabels = data?.statusBreakdown.map((s) => s.label) || [];
  const statusCounts = data?.statusBreakdown.map((s) => s.count) || [];
  const statusColors = ['#254EDB', '#0F9D68', '#E59500', '#E85D3F', '#6366F1'];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto select-none">
      {/* 1. Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-elevated p-6 rounded-md border border-outline">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-coral text-white flex items-center justify-center font-bold">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-on-surface tracking-tight">Proposals &amp; Bid Dynamics Intelligence</h1>
                <span className="text-[10px] font-bold text-coral-text bg-coral-tint px-2.5 py-0.5 rounded-full">
                  Bidding Liquidity Live
                </span>
              </div>
              <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                Freelancer pitch volume, hiring conversion rates, bid price distributions, and client selection speed.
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
          <span className="text-xs text-on-surface-muted font-medium">Aggregating proposal intelligence...</span>
        </div>
      ) : isError || !data ? (
        <div className="p-8 text-center bg-coral-tint text-coral-text rounded-md border border-coral/30 text-xs font-semibold">
          Failed to fetch proposal analytics. Check backend connection.
        </div>
      ) : (
        <>
          {/* 3. Top KPI Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Proposals Submitted */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-coral transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Proposals Submitted</span>
                <div className="w-9 h-9 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                  <FileText className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  {data.kpis.totalProposals.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-coral-text bg-coral-tint px-2 py-0.5 rounded-full">
                    <Sparkles className="h-3 w-3" />
                    <span>{data.kpis.acceptedCount} successfully hired</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Acceptance Win Rate */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-jade transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Acceptance Win Rate</span>
                <div className="w-9 h-9 rounded-md bg-jade-tint text-jade-text border border-jade/20 flex items-center justify-center font-bold">
                  <Percent className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-jade-text leading-none tabular-nums">
                  {data.kpis.acceptanceRate}%
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    Proposals converted into contracts
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Competition Ratio */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Competition Ratio</span>
                <div className="w-9 h-9 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                  <Scale className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-primary leading-none tabular-nums">
                  {data.kpis.avgProposalsPerJob}
                  <span className="text-xs font-normal text-on-surface-muted"> / job</span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    Healthy talent density
                  </span>
                </div>
              </div>
            </div>

            {/* Card 4: Average Bid Value */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-saffron transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Average Bid Value</span>
                <div className="w-9 h-9 rounded-md bg-saffron-tint text-saffron-text border border-saffron/20 flex items-center justify-center font-bold">
                  <DollarSign className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-saffron-text leading-none tabular-nums">
                  ${data.kpis.avgBidAmount.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-saffron-text bg-saffron-tint px-2 py-0.5 rounded-full">
                    Average freelancer offer
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Main Visualizations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Proposals Submitted vs Accepted */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    Proposal Submission &amp; Contract Acceptance
                  </h3>
                  <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                    Bids lodged by freelancers compared to client approvals ({data.timeframe.toUpperCase()}).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-coral-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-coral" />
                    <span className="text-[11px] font-bold text-coral-text">Submitted</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-jade-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-jade" />
                    <span className="text-[11px] font-bold text-jade-text">Accepted</span>
                  </div>
                </div>
              </div>

              <AnalyticsAreaLineChart
                labels={timelineLabels}
                datasets={[
                  { label: 'Proposals Submitted', data: submittedData, color: '#E85D3F' },
                  { label: 'Proposals Accepted', data: acceptedData, color: '#0F9D68' },
                ]}
                height={280}
              />
            </div>

            {/* Chart 2: Bid Amount vs Job Budget Ratio */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">Bid Price vs Client Budget Index</h3>
                <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                  How freelancer proposed prices align with the posted job budget target.
                </p>
              </div>

              <AnalyticsBarChart
                labels={ratioLabels}
                datasets={[
                  {
                    label: 'Proposals Count',
                    data: ratioCounts,
                    color: '#254EDB',
                  },
                ]}
                height={280}
              />
            </div>
          </div>

          {/* 5. Status Breakdown & Bid Intelligence Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Status Breakdown Doughnut */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-on-surface">Proposal Status Distribution</h3>
                <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                  Current review, acceptance, and decline states.
                </p>

                <div className="mt-4">
                  <AnalyticsDoughnutChart
                    labels={statusLabels}
                    data={statusCounts}
                    colors={statusColors}
                    height={210}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-4 border-t border-outline text-xs">
                {data.statusBreakdown.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5 rounded-md hover:bg-surface-secondary transition-colors">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: statusColors[idx % statusColors.length] }}
                      />
                      <span className="font-medium text-on-surface-muted">{s.label}</span>
                    </div>
                    <span className="font-bold text-on-surface tabular-nums">{s.count} bids</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Marketplace Proposal Health Insights */}
            <div className="lg:col-span-2 bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex items-center gap-2.5 border-b border-outline pb-3">
                <div className="w-8 h-8 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface">
                    Marketplace Bidding Dynamics &amp; Health Insights
                  </h3>
                  <p className="text-[11px] text-on-surface-muted font-medium">
                    Automated telemetry and heuristics on talent competition.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-md bg-jade-tint border border-jade/25 space-y-2">
                  <div className="flex items-center gap-2 text-jade-text font-bold text-xs">
                    <Award className="h-4 w-4" />
                    <span>Competitive Talent Equilibrium</span>
                  </div>
                  <p className="text-xs text-on-surface-muted font-medium leading-relaxed">
                    With an average of <strong className="text-jade-text">{data.kpis.avgProposalsPerJob} bids per job</strong>, clients receive high quality choice within hours without overwhelming spam.
                  </p>
                </div>

                <div className="p-4 rounded-md bg-primary-tint border border-primary/25 space-y-2">
                  <div className="flex items-center gap-2 text-primary font-bold text-xs">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Conversion Velocity</span>
                  </div>
                  <p className="text-xs text-on-surface-muted font-medium leading-relaxed">
                    Over <strong className="text-primary">{data.kpis.acceptedCount} proposals</strong> successfully converted into funded contracts in this timeframe, yielding a win rate of <strong className="text-on-surface">{data.kpis.acceptanceRate}%</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-md bg-coral-tint border border-coral/25 space-y-2">
                  <div className="flex items-center gap-2 text-coral-text font-bold text-xs">
                    <DollarSign className="h-4 w-4" />
                    <span>Price Anchor Alignment</span>
                  </div>
                  <p className="text-xs text-on-surface-muted font-medium leading-relaxed">
                    Most bids stay within &plusmn;10% of the client&apos;s budget anchor, reflecting realistic client budgeting and professional talent alignment.
                  </p>
                </div>

                <div className="p-4 rounded-md bg-saffron-tint border border-saffron/25 space-y-2">
                  <div className="flex items-center gap-2 text-saffron-text font-bold text-xs">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Spam &amp; Risk Guardrails</span>
                  </div>
                  <p className="text-xs text-on-surface-muted font-medium leading-relaxed">
                    Only <strong className="text-saffron-text">{data.kpis.flaggedCount} proposals</strong> were flagged by automated heuristic guards for off-platform payment solicitations.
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
