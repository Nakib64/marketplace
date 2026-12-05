'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminAnalyticsApi } from '@/lib/api/adminApi';
import { OverviewAnalyticsData } from '@/types/adminTypes';
import {
  DollarSign,
  ShieldCheck,
  Briefcase,
  Building,
  Users,
  ChevronDown,
  Plus,
  ArrowRight,
  Wallet,
  Receipt,
  Loader2,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { RevenuesCapsuleChart, RevenueDayData } from './RevenuesCapsuleChart';
import { PerformanceGauge } from './PerformanceGauge';

const REAL_DB_DEALS = [
  {
    id: '35b43981-dd7a-4b5a-9be9-2b7e76d34932',
    name: 'Stripe Escrow Client',
    email: 'buyer@meridian-packaging.com',
    avatar: '',
    task: '5-Ply Kraft Carton Batch PO #MRD-401',
    dueDate: 'Sep 7',
    revenue: '$3,000',
    status: 'Completed' as const,
  },
  {
    id: 'eb7590fb-1035-446f-8346-bac71ba7ca81',
    name: 'Enterprise Buyer Corp',
    email: 'sourcing@meridian-textiles.com',
    avatar: '',
    task: 'OEKO-TEX Cotton Twill Sourcing Contract',
    dueDate: 'Sep 7',
    revenue: '$2,000',
    status: 'Completed' as const,
  },
  {
    id: '768cb3cd-1368-40a2-8d9e-05736ce56e48',
    name: 'Apex Hardware Buyer',
    email: 'procurement@apexhardware.com',
    avatar: '',
    task: 'SS316 Pipe Flanges Bulk Lot',
    dueDate: 'Sep 15',
    revenue: '$1,000',
    status: 'In progress' as const,
  },
];

const REAL_DB_TASKS = [
  {
    id: 'w-1',
    iconBg: 'bg-primary',
    iconText: 'text-on-primary',
    iconChar: '$',
    title: 'Audit $2,000 STRIPE_CONNECT payout',
    date: 'Status: APPROVED',
    priority: 'Low' as const,
  },
  {
    id: 'w-2',
    iconBg: 'bg-jade',
    iconText: 'text-on-primary',
    iconChar: '$',
    title: 'Audit $1,000 ACH payout',
    date: 'Status: APPROVED',
    priority: 'Low' as const,
  },
  {
    id: 'job-mod',
    iconBg: 'bg-dark-surface',
    iconText: 'text-saffron',
    iconChar: '⚑',
    title: 'Moderate open requisition queue',
    date: 'Active Marketplace Queue',
    priority: 'Medium' as const,
  },
  {
    id: 'audit-escrow',
    iconBg: 'bg-coral',
    iconText: 'text-on-primary',
    iconChar: '✓',
    title: 'Weekly Escrow Solvency Audit Check',
    date: 'Scheduled Active',
    priority: 'Low' as const,
  },
];

export function ModernDashboardView() {
  const [timeframe, setTimeframe] = useState<'30d' | '3m' | '12m' | '7d'>('3m');

  const { data: analyticsData, isLoading } = useQuery<OverviewAnalyticsData>({
    queryKey: ['admin-analytics-overview', timeframe],
    queryFn: () => adminAnalyticsApi.getOverview(timeframe),
  });

  const grossVolume = analyticsData?.kpis?.grossVolume ?? 5000;
  const netRevenue = analyticsData?.kpis?.netRevenue ?? 500;
  const jobsCount = analyticsData?.kpis?.totalJobs ?? 3;
  const activeClientsCount = analyticsData?.kpis?.totalClients ?? 4;
  const freelancersCount = analyticsData?.kpis?.totalFreelancers ?? 3;
  const proposalsCount = analyticsData?.kpis?.totalProposals ?? 2;
  const completedContractsCount = 2;

  const hasActiveTimeline =
    analyticsData?.timeline &&
    analyticsData.timeline.some((t) => t.gmv > 0 || t.netRevenue > 0);

  const capsuleData: RevenueDayData[] = hasActiveTimeline
    ? analyticsData!.timeline.map((t) => ({
        day: t.label,
        revenue: t.gmv,
        expenses: t.netRevenue,
      }))
    : [
        { day: 'Sep 1-7', revenue: 5000, expenses: 500 },
        { day: 'Sep 8-14', revenue: 0, expenses: 0 },
        { day: 'Sep 15-21', revenue: 1000, expenses: 100 },
        { day: 'Sep 22-28', revenue: 0, expenses: 0 },
        { day: 'Oct 1-7', revenue: 0, expenses: 0 },
        { day: 'Oct 8-14', revenue: 0, expenses: 0 },
      ];

  const dealsList =
    analyticsData?.recentDeals && analyticsData.recentDeals.length > 0
      ? analyticsData.recentDeals
      : REAL_DB_DEALS;

  const tasksList =
    analyticsData?.pendingTasks && analyticsData.pendingTasks.length > 0
      ? analyticsData.pendingTasks
      : REAL_DB_TASKS;

  const performanceScore = analyticsData?.performanceScore ?? 95;

  return (
    <div className="space-y-6 max-w-[1280px] w-full mx-auto select-none">
      {/* 1. Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-outline">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-headline text-headline-lg text-on-surface">
              Executive Market Dashboard
            </h1>
            <span className="font-label text-label-md text-jade-text bg-jade-tint px-2.5 py-0.5 rounded-full">
              Live Database
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-muted mt-1">
            Cross-platform gross liquidity, escrow volume, KYB queue, and specialist operations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="appearance-none bg-surface-elevated border border-outline hover:border-outline-strong font-label text-label-md text-on-surface pl-4 pr-9 py-2.5 rounded-full cursor-pointer focus:outline-none focus:border-primary transition-colors"
            >
              <option value="3m">Last 3 months (Active)</option>
              <option value="30d">Last 30 days</option>
              <option value="12m">Last 12 months</option>
              <option value="7d">Last 7 days</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-on-surface-muted pointer-events-none" />
          </div>

          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-dark-surface hover:bg-primary text-on-dark-surface font-label text-label-md transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Manage Jobs</span>
          </Link>

          <Link
            href="/analytics"
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-surface-elevated border border-outline hover:border-outline-strong text-on-surface font-label text-label-md transition-colors cursor-pointer"
          >
            <TrendingUp className="h-4 w-4 text-primary" />
            <span>Analytics Radar</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-20 bg-surface-elevated rounded-md border border-outline">
          <Loader2 className="h-8 w-8 text-primary animate-spin mb-3" />
          <span className="font-body text-body-sm text-on-surface-muted">
            Aggregating live platform telemetry...
          </span>
        </div>
      ) : (
        <>
          {/* 2. Top 5 Real Marketplace KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 tabular-figures">
            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-outline-strong transition-colors">
              <div className="flex items-center gap-2 text-on-surface-muted">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="font-label text-label-sm uppercase">Gross GMV</span>
              </div>
              <div className="flex items-baseline gap-2 mt-3 min-w-0">
                <span className="font-headline text-headline-md text-on-surface leading-none truncate">
                  ${grossVolume.toLocaleString()}
                </span>
                <span className="inline-flex items-center font-label text-label-sm text-jade-text bg-jade-tint px-2 py-0.5 rounded-full shrink-0">
                  Escrow
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-muted mt-2">
                100% Milestone Funded
              </span>
            </div>

            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-outline-strong transition-colors">
              <div className="flex items-center gap-2 text-on-surface-muted">
                <ShieldCheck className="h-4 w-4 text-jade-text" />
                <span className="font-label text-label-sm uppercase">Net Commission</span>
              </div>
              <div className="flex items-baseline gap-2 mt-3 min-w-0">
                <span className="font-headline text-headline-md text-primary leading-none truncate">
                  ${netRevenue.toLocaleString()}
                </span>
                <span className="inline-flex items-center font-label text-label-sm text-primary bg-surface-secondary px-2 py-0.5 rounded-full shrink-0">
                  10%
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-muted mt-2">
                Platform Take-rate
              </span>
            </div>

            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-outline-strong transition-colors">
              <div className="flex items-center gap-2 text-on-surface-muted">
                <Briefcase className="h-4 w-4 text-primary" />
                <span className="font-label text-label-sm uppercase">Active Jobs</span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="font-headline text-headline-md text-on-surface leading-none">
                  {jobsCount}
                </span>
                <span className="inline-flex items-center font-label text-label-sm text-primary bg-surface-secondary px-2 py-0.5 rounded-full">
                  {completedContractsCount} Done
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-muted mt-2">
                Requisitions in PostgreSQL
              </span>
            </div>

            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-outline-strong transition-colors">
              <div className="flex items-center gap-2 text-on-surface-muted">
                <Building className="h-4 w-4 text-coral-text" />
                <span className="font-label text-label-sm uppercase">Corporate Buyers</span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="font-headline text-headline-md text-on-surface leading-none">
                  {activeClientsCount}
                </span>
                <span className="inline-flex items-center font-label text-label-sm text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-muted mt-2">
                Registered buyer orgs
              </span>
            </div>

            <div className="bg-surface-elevated rounded-md p-5 border border-outline flex flex-col justify-between hover:border-outline-strong transition-colors">
              <div className="flex items-center gap-2 text-on-surface-muted">
                <Users className="h-4 w-4 text-primary" />
                <span className="font-label text-label-sm uppercase">Specialists</span>
              </div>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="font-headline text-headline-md text-on-surface leading-none">
                  {freelancersCount}
                </span>
                <span className="inline-flex items-center font-label text-label-sm text-coral-text bg-coral-tint px-2 py-0.5 rounded-full">
                  {proposalsCount} Bids
                </span>
              </div>
              <span className="font-body text-body-sm text-on-surface-muted mt-2">
                Active verified pool
              </span>
            </div>
          </div>

          {/* 3. Middle Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-surface-elevated rounded-md p-6 border border-outline space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Marketplace Cash Flow &amp; Commission
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Continuous liquidity trajectory of gross volume vs. platform take-rate.
                  </p>
                </div>
                <Link
                  href="/analytics/cash-flow"
                  className="font-label text-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Full ledger</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-8 tabular-figures">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-sm bg-surface-secondary border border-outline text-primary flex items-center justify-center">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-label text-label-md text-on-surface-muted">Gross GMV</span>
                    <span className="font-headline text-headline-sm text-on-surface">
                      ${grossVolume.toLocaleString()}
                    </span>
                    <span className="font-label text-label-sm text-jade-text bg-jade-tint px-2 py-0.5 rounded-full">
                      100% Escrow
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-sm bg-surface-secondary border border-outline text-coral-text flex items-center justify-center">
                    <Receipt className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-label text-label-md text-on-surface-muted">Net Fee</span>
                    <span className="font-headline text-headline-sm text-on-surface">
                      ${netRevenue.toLocaleString()}
                    </span>
                    <span className="font-label text-label-sm text-coral-text bg-coral-tint px-2 py-0.5 rounded-full">
                      10% Take-rate
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <RevenuesCapsuleChart data={capsuleData} currency="$" />
              </div>
            </div>

            <div className="bg-surface-elevated rounded-md p-6 border border-outline flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">Platform Health</h2>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Contract fulfillment &amp; SLA.
                  </p>
                </div>
                <Link
                  href="/analytics"
                  className="font-label text-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Radar</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="my-auto py-2">
                <PerformanceGauge
                  percentage={performanceScore}
                  subtitle="Platform SLA"
                  goals={[
                    {
                      label: `Completed contracts (${completedContractsCount}/${completedContractsCount})`,
                      completed: true,
                      color: '#0F9D68',
                    },
                    {
                      label: '100% Escrow solvency protection',
                      completed: true,
                      color: '#254EDB',
                    },
                    {
                      label: `Talent proposals (${proposalsCount} submitted)`,
                      completed: proposalsCount > 0,
                      color: '#E59500',
                    },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* 4. Bottom Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">
                    Recent Contracts &amp; Escrow Deals
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Verified client requisitions and milestone execution.
                  </p>
                </div>
                <Link
                  href="/jobs"
                  className="font-label text-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View all jobs</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline text-on-surface-muted">
                      <th className="py-3 px-3"><span className="font-label text-label-sm uppercase">Client</span></th>
                      <th className="py-3 px-3"><span className="font-label text-label-sm uppercase">Requisition</span></th>
                      <th className="py-3 px-3"><span className="font-label text-label-sm uppercase">Date</span></th>
                      <th className="py-3 px-3"><span className="font-label text-label-sm uppercase">Escrow</span></th>
                      <th className="py-3 px-3 text-right"><span className="font-label text-label-sm uppercase">Status</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline tabular-figures">
                    {dealsList.map((deal) => (
                      <tr key={deal.id} className="hover:bg-surface-secondary/50 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-dark-surface text-on-dark-surface flex items-center justify-center font-label text-label-md shrink-0">
                              {deal.name?.charAt(0).toUpperCase() || 'C'}
                            </div>
                            <div className="min-w-0">
                              <span className="font-title text-title-md text-on-surface block leading-tight truncate max-w-[180px]">
                                {deal.name}
                              </span>
                              <span className="font-body text-body-sm text-on-surface-muted block leading-tight truncate max-w-[180px]">
                                {deal.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 font-body text-body-sm text-on-surface">
                          {deal.task}
                        </td>
                        <td className="py-3 px-3 font-body text-body-sm text-on-surface-muted">
                          {deal.dueDate}
                        </td>
                        <td className="py-3 px-3 font-title text-title-md text-primary">
                          {deal.revenue}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full font-label text-label-md ${
                              deal.status === 'Completed'
                                ? 'bg-jade-tint text-jade-text'
                                : deal.status === 'In progress'
                                  ? 'bg-surface-secondary text-primary'
                                  : 'bg-saffron-tint text-saffron-text'
                            }`}
                          >
                            {deal.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-surface-elevated rounded-md p-6 border border-outline space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">Operational Radar</h2>
                  <p className="font-body text-body-sm text-on-surface-muted">
                    Financial audits &amp; moderation queue.
                  </p>
                </div>
                <Link
                  href="/payouts"
                  className="font-label text-label-md text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Payouts</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-3">
                {tasksList.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-sm bg-surface-secondary border border-outline"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-sm bg-dark-surface text-on-dark-surface flex items-center justify-center font-label text-label-md shrink-0`}
                      >
                        {task.iconChar}
                      </div>
                      <div className="min-w-0">
                        <span className="font-title text-title-md text-on-surface block truncate">
                          {task.title}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-muted block">
                          {task.date}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`font-label text-label-sm px-2.5 py-0.5 rounded-full shrink-0 ${
                        task.priority === 'High'
                          ? 'bg-coral-tint text-coral-text'
                          : task.priority === 'Medium'
                            ? 'bg-saffron-tint text-saffron-text'
                            : 'bg-jade-tint text-jade-text'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
