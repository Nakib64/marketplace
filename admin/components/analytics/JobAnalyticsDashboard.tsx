'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { JobAnalyticsData } from '@/types/adminTypes';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  DollarSign,
  AlertTriangle,
  Loader2,
  TrendingUp,
  FolderTree,
  ArrowRight,
  Sparkles,
  Layers,
} from 'lucide-react';
import Link from 'next/link';
import { AnalyticsTimeframeFilter } from './AnalyticsTimeframeFilter';
import { AnalyticsSubNav } from './AnalyticsSubNav';
import { AnalyticsAreaLineChart, AnalyticsBarChart } from './AnalyticsChart';

export function JobAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  const { data, isLoading, isError } = useQuery<JobAnalyticsData>({
    queryKey: ['admin-analytics-jobs', timeframe],
    queryFn: () => adminAnalyticsApi.getJobs(timeframe),
  });

  const timelineLabels = data?.timeline.map((t) => t.label) || [];
  const createdData = data?.timeline.map((t) => t.created) || [];
  const completedData = data?.timeline.map((t) => t.completedOrHired) || [];

  const statusLabels = data?.statusBreakdown.map((s) => s.status) || [];
  const statusCounts = data?.statusBreakdown.map((s) => s.count) || [];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto select-none">
      {/* 1. Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-elevated p-6 rounded-md border border-outline">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-saffron text-on-surface flex items-center justify-center font-bold">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-on-surface tracking-tight">Job Postings &amp; Requisition Analytics</h1>
                <span className="text-[10px] font-bold text-saffron-text bg-saffron-tint px-2.5 py-0.5 rounded-full">
                  Requisition Flow Live
                </span>
              </div>
              <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                Employer hiring demand, project fill velocities, status segmentation, and category capital.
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
          <span className="text-xs text-on-surface-muted font-medium">Aggregating job posting analytics...</span>
        </div>
      ) : isError || !data ? (
        <div className="p-8 text-center bg-coral-tint text-coral-text rounded-md border border-coral/30 text-xs font-semibold">
          Failed to fetch job posting analytics. Check backend connection.
        </div>
      ) : (
        <>
          {/* 3. Top KPI Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Jobs In Window */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-saffron transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Jobs In Window</span>
                <div className="w-9 h-9 rounded-md bg-saffron-tint text-saffron-text border border-saffron/20 flex items-center justify-center font-bold">
                  <Briefcase className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  {data.kpis.totalJobs.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    {data.kpis.openJobs} Open
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    {data.kpis.inProgressJobs} Active
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Avg Job Budget */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-jade transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Average Job Budget</span>
                <div className="w-9 h-9 rounded-md bg-jade-tint text-jade-text border border-jade/20 flex items-center justify-center font-bold">
                  <DollarSign className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-jade-text leading-none tabular-nums">
                  ${data.kpis.avgJobBudget.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    Across all active categories
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Fill Rate */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Contract Fill Rate</span>
                <div className="w-9 h-9 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                  <CheckCircle2 className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-primary leading-none tabular-nums">
                  {data.kpis.completionRate}%
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    Successful hire conversion
                  </span>
                </div>
              </div>
            </div>

            {/* Card 4: Moderation Risk */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-coral transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Moderation Risk</span>
                <div className="w-9 h-9 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                  <AlertTriangle className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-coral-text leading-none tabular-nums">
                  {data.kpis.flaggedCount}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <Link
                    href="/jobs/flagged"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-coral-text bg-coral-tint px-2 py-0.5 rounded-full hover:underline"
                  >
                    <span>Inspect flagged queue</span>
                    <ArrowRight className="h-2.5 w-2.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Main Visualizations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Job Creation vs Completion */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    Job Creation vs Contract Inception
                  </h3>
                  <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                    Requisitions posted compared to funded freelancer hires ({data.timeframe.toUpperCase()}).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-saffron-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-saffron" />
                    <span className="text-[11px] font-bold text-saffron-text">Created</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-jade-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-jade" />
                    <span className="text-[11px] font-bold text-jade-text">Hired</span>
                  </div>
                </div>
              </div>

              <AnalyticsAreaLineChart
                labels={timelineLabels}
                datasets={[
                  { label: 'Jobs Created', data: createdData, color: '#E59500' },
                  { label: 'Hired / In Progress', data: completedData, color: '#0F9D68' },
                ]}
                height={280}
              />
            </div>

            {/* Chart 2: Job Status Segmentation */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">Job Lifecycle Status Breakdown</h3>
                <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                  Proportion of requisitions in open bidding, active contract, and completion.
                </p>
              </div>

              <AnalyticsBarChart
                labels={statusLabels}
                datasets={[
                  {
                    label: 'Jobs Count',
                    data: statusCounts,
                    color: '#254EDB',
                  },
                ]}
                height={280}
              />
            </div>
          </div>

          {/* 5. Category Requisition Breakdown Table */}
          <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
            <div className="flex items-center justify-between border-b border-outline pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-md bg-jade-tint text-jade-text border border-jade/20 flex items-center justify-center font-bold">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface">Category Demand &amp; Budget Allocation</h3>
                  <p className="text-[11px] text-on-surface-muted font-medium">
                    Total project count and aggregated employer capital deployed by category.
                  </p>
                </div>
              </div>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
              >
                <span>Taxonomy Tree</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-outline text-on-surface-muted font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-3">Industry Domain</th>
                    <th className="py-2.5 px-3">Jobs Posted</th>
                    <th className="py-2.5 px-3">Average Job Budget</th>
                    <th className="py-2.5 px-3 text-right">Aggregated Category Capital</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {data.categoryBreakdown.map((cat, idx) => {
                    const domainColors = [
                      'bg-jade-tint text-jade-text border-jade/25',
                      'bg-primary-tint text-primary border-primary/25',
                      'bg-coral-tint text-coral-text border-coral/25',
                      'bg-saffron-tint text-saffron-text border-saffron/25',
                      'bg-surface-secondary text-on-surface border-outline',
                    ];
                    const colorStyle = domainColors[idx % domainColors.length];

                    return (
                      <tr key={cat.id} className="hover:bg-surface-secondary/50 transition-colors">
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border ${colorStyle}`}>
                            {cat.name}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-on-surface">
                          <span className="bg-surface-secondary text-on-surface px-2 py-0.5 rounded-full text-[11px] font-bold">
                            {cat.count} jobs
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-on-surface tabular-nums">
                          ${cat.avgBudget.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-jade-text text-sm tabular-nums">
                          ${cat.volume.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
