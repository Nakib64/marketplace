import React from 'react';
import Link from 'next/link';
import { Job } from '../types/jobsTypes';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  const proposalsCount = job._count?.proposals || 0;
  const companyName = job.client?.clientProfile?.companyName || 'Verified Client';

  return (
    <article className="group p-6 rounded-md bg-surface-elevated border border-outline hover:border-outline-strong transition-colors duration-state-change flex flex-col gap-4">
      {/* Top Meta & Proposals */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-label text-label-md px-2.5 py-0.5 rounded-full bg-jade-tint text-jade-text">
            OPEN
          </span>
          <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
            Posted {formatRelativeTime(job.createdAt)}
          </span>
        </div>
        <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
          {proposalsCount} Proposals
        </span>
      </div>

      {/* Job Title */}
      <Link href={`/jobs/${job.slug || job.id}`}>
        <h3 className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors cursor-pointer">
          {job.title}
        </h3>
      </Link>

      {/* Description Snippet */}
      <p className="font-body text-body-md text-on-surface-muted leading-relaxed line-clamp-2">
        {job.description}
      </p>

      {/* Skills Pills */}
      <div className="flex flex-wrap gap-2">
        {job.skills?.slice(0, 5).map((skill) => (
          <span
            key={skill}
            className="px-2.5 py-1 rounded-sm bg-surface-secondary border border-outline font-label text-label-md text-on-surface"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Footer: Budget, Verified Client, CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-outline">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-headline text-headline-sm text-primary tabular-nums">
            {formatCurrency(job.budget)} Fixed
          </span>
          <span className="font-body text-body-sm text-on-surface-muted inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[15px] text-primary" aria-hidden="true">verified</span>
            {companyName}
          </span>
          <span className="font-body text-body-sm text-on-surface-muted">
            {job.categoryName || job.category?.name || 'Compliance & QA'}
          </span>
        </div>

        <Link
          href={`/jobs/${job.slug || job.id}`}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-dark-surface hover:bg-primary text-on-dark-surface font-label text-label-md transition-colors duration-state-change self-start sm:self-auto"
        >
          Inspect &amp; Propose ↗
        </Link>
      </div>
    </article>
  );
}
