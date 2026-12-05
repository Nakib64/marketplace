'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { ClientAnalyticsData } from '@/types/adminTypes';
import {
  Building,
  DollarSign,
  Briefcase,
  Repeat,
  Loader2,
  TrendingUp,
  Star,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { AnalyticsTimeframeFilter } from './AnalyticsTimeframeFilter';
import { AnalyticsSubNav } from './AnalyticsSubNav';
import { AnalyticsAreaLineChart, AnalyticsBarChart, AnalyticsDoughnutChart } from './AnalyticsChart';

export function ClientAnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState('30d');

  const { data, isLoading, isError } = useQuery<ClientAnalyticsData>({
    queryKey: ['admin-analytics-clients', timeframe],
    queryFn: () => adminAnalyticsApi.getClients(timeframe),
  });

  const timelineLabels = data?.timeline.map((t) => t.label) || [];
  const clientSignups = data?.timeline.map((t) => t.clientSignups) || [];
  const jobsPosted = data?.timeline.map((t) => t.jobsPosted) || [];

  const spendLabels = data?.spendTiers.map((s) => s.label) || [];
  const spendCounts = data?.spendTiers.map((s) => s.count) || [];

  const spendColors = ['#254EDB', '#0F9D68', '#E59500', '#E85D3F', '#6366F1'];

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto select-none">
      {/* 1. Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-elevated p-6 rounded-md border border-outline">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center font-bold">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-on-surface tracking-tight">Client &amp; Employer Spend Intelligence</h1>
                <span className="text-[10px] font-bold text-primary bg-primary-tint px-2.5 py-0.5 rounded-full">
                  Enterprise Hirers Live
                </span>
              </div>
              <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                Client acquisition velocity, hiring repetition rates, spend tiers, and corporate accounts.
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
          <span className="text-xs text-on-surface-muted font-medium">Loading client analytics models...</span>
        </div>
      ) : isError || !data ? (
        <div className="p-8 text-center bg-coral-tint text-coral-text rounded-md border border-coral/30 text-xs font-semibold">
          Failed to fetch client metrics. Check backend connection.
        </div>
      ) : (
        <>
          {/* 3. Top KPI Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Hirers */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-primary transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Total Hirer Accounts</span>
                <div className="w-9 h-9 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                  <Building className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  {data.kpis.totalClients.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>+{data.kpis.newClientsInPeriod} new in this window</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Gross Client Spend */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-jade transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Gross Client Spend</span>
                <div className="w-9 h-9 rounded-md bg-jade-tint text-jade-text border border-jade/20 flex items-center justify-center font-bold">
                  <DollarSign className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-jade-text leading-none tabular-nums">
                  ${data.kpis.totalClientSpent.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                    Escrow &amp; funded milestones
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Avg Spend Per Client */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-saffron transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Average Client Value</span>
                <div className="w-9 h-9 rounded-md bg-saffron-tint text-saffron-text border border-saffron/20 flex items-center justify-center font-bold">
                  <TrendingUp className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-on-surface leading-none tabular-nums">
                  ${data.kpis.avgSpendPerClient.toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-saffron-text bg-saffron-tint px-2 py-0.5 rounded-full">
                    Per registered employer account
                  </span>
                </div>
              </div>
            </div>

            {/* Card 4: Repeat Hiring Rate */}
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-coral transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-on-surface-muted">Repeat Hiring Rate</span>
                <div className="w-9 h-9 rounded-md bg-coral-tint text-coral-text border border-coral/20 flex items-center justify-center font-bold">
                  <Repeat className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[26px] font-extrabold text-coral-text leading-none tabular-nums">
                  {data.kpis.repeatHiringRate}%
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="inline-flex items-center text-[10px] font-bold text-coral-text bg-coral-tint px-2 py-0.5 rounded-full">
                    Clients posting 2+ job requisitions
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Main Visualizations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Client Signups vs Jobs Posted */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    Client Onboarding &amp; Requisition Trajectory
                  </h3>
                  <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                    Employer account creation alongside posted project openings ({data.timeframe.toUpperCase()}).
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-primary-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-[11px] font-bold text-primary">Hirers</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-jade-tint px-2.5 py-1 rounded-md">
                    <span className="w-2 h-2 rounded-full bg-jade" />
                    <span className="text-[11px] font-bold text-jade-text">Job Posts</span>
                  </div>
                </div>
              </div>

              <AnalyticsAreaLineChart
                labels={timelineLabels}
                datasets={[
                  { label: 'Client Signups', data: clientSignups, color: '#254EDB' },
                  { label: 'Job Postings', data: jobsPosted, color: '#0F9D68' },
                ]}
                height={280}
              />
            </div>

            {/* Chart 2: Client Spend Tiers Bar Chart */}
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div>
                <h3 className="text-base font-bold text-on-surface">Employer Spend Segmentation</h3>
                <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                  Categorization of client accounts by cumulative project capital spent.
                </p>
              </div>

              <AnalyticsBarChart
                labels={spendLabels}
                datasets={[
                  {
                    label: 'Client Accounts',
                    data: spendCounts,
                    color: '#254EDB',
                  },
                ]}
                height={280}
              />
            </div>
          </div>

          {/* 5. Spend Segmentation Doughnut & Top Spenders Leaderboard */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-on-surface">Tier Share Distribution</h3>
                <p className="text-xs text-on-surface-muted font-medium mt-0.5">
                  Proportion of Enterprise vs Growth accounts.
                </p>

                <div className="mt-4">
                  <AnalyticsDoughnutChart
                    labels={spendLabels}
                    data={spendCounts}
                    colors={spendColors}
                    height={210}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-4 border-t border-outline text-xs">
                {data.spendTiers.map((t, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5 rounded-md hover:bg-surface-secondary transition-colors">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: spendColors[idx % spendColors.length] }}
                      />
                      <span className="font-medium text-on-surface-muted">{t.label}</span>
                    </div>
                    <span className="font-bold text-on-surface tabular-nums">{t.count} clients</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Spenders Table */}
            <div className="lg:col-span-2 bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex items-center justify-between border-b border-outline pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-md bg-primary-tint text-primary border border-primary/20 flex items-center justify-center font-bold">
                    <Building className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-on-surface">Top Spending Employers &amp; Brands</h3>
                    <p className="text-[11px] text-on-surface-muted font-medium">
                      Highest capital deployment and enterprise clients.
                    </p>
                  </div>
                </div>
                <Link
                  href="/users/clients"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  <span>Full Directory</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-outline text-on-surface-muted font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-3">Company / Client</th>
                      <th className="py-2.5 px-3">Rating</th>
                      <th className="py-2.5 px-3">Jobs Posted</th>
                      <th className="py-2.5 px-3 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {data.topSpenders.map((cl, index) => {
                      const avatarColors = [
                        'bg-primary-tint text-primary',
                        'bg-jade-tint text-jade-text',
                        'bg-saffron-tint text-saffron-text',
                        'bg-coral-tint text-coral-text',
                        'bg-surface-secondary text-on-surface',
                      ];
                      const avatarColor = avatarColors[index % avatarColors.length];
                      const initials = (cl.companyName || cl.email || 'CL').substring(0, 2).toUpperCase();

                      return (
                        <tr key={cl.id} className="hover:bg-surface-secondary/50 transition-colors">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 ${avatarColor}`}>
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-on-surface block truncate max-w-[200px]">
                                  {cl.companyName || 'Corporate Client'}
                                </span>
                                <span className="text-[11px] text-on-surface-muted truncate block max-w-[200px]">
                                  {cl.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="inline-flex items-center gap-1 bg-saffron-tint px-2 py-0.5 rounded-full text-saffron-text font-bold border border-saffron/25 tabular-nums">
                              <Star className="h-3 w-3 fill-saffron text-saffron" />
                              <span>{cl.rating.toFixed(1)}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-on-surface">
                            <span className="bg-jade-tint text-jade-text px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                              {cl.totalJobPosts} requisitions
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-extrabold text-jade-text text-sm tabular-nums">
                            ${cl.totalSpent.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
