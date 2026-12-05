'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useJobsSearch } from '../hooks/useJobsSearch';
import { JobSearchBar } from './JobSearchBar';
import { JobFilterSidebar } from './JobFilterSidebar';
import { JobFeedList } from './JobFeedList';

export function JobSearchView() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const isClient = isAuthenticated && user?.role === 'CLIENT';

  useEffect(() => {
    if (isClient) {
      router.replace('/dashboard/jobs');
    }
  }, [isClient, router]);

  const {
    jobs,
    total,
    page,
    totalPages,
    isLoading,
    currentParams,
    updateFilters,
    clearFilters,
  } = useJobsSearch(!isClient);

  if (isClient) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16">
        <div className="w-16 h-16 rounded-full bg-saffron-tint text-saffron-text flex items-center justify-center mb-4 border border-saffron/25">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="font-headline text-headline-sm text-on-surface mb-2">Client Workspace Redirection</h2>
        <p className="font-body text-body-md text-on-surface-muted max-w-md mb-6 leading-relaxed">
          Service tender browsing is reserved for specialists. Clients manage their posted service jobs and proposals inside their client workspace.
        </p>
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-surface-secondary border border-outline font-label text-label-md text-primary">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Redirecting to your job posts dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-2 pb-5 border-b border-outline">
        <p className="font-label text-label-sm uppercase text-coral-text">
          INDUSTRIAL COMPLIANCE &amp; QA SERVICES
        </p>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Service Tenders Directory
        </h1>
      </div>

      <JobSearchBar currentParams={currentParams} onSearch={updateFilters} />

      <div className="flex flex-col lg:flex-row items-start gap-6 w-full">
        <JobFilterSidebar
          currentParams={currentParams}
          onUpdate={updateFilters}
          onClear={clearFilters}
        />

        <JobFeedList
          jobs={jobs}
          total={total}
          page={page}
          totalPages={totalPages}
          isLoading={isLoading}
          onPageChange={(p) => updateFilters({ page: p })}
          onClearFilters={clearFilters}
        />
      </div>
    </div>
  );
}
