'use client';

import React from 'react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { useAuthStore } from '@/stores/useAuthStore';
import { FreelancerProfile } from '../types/talentTypes';

interface TalentCardProps {
  profile: FreelancerProfile;
}

export function TalentCard({ profile }: TalentCardProps) {
  const user = useAuthStore((s) => s.user);
  const isFreelancer = user?.role === 'FREELANCER';

  const displayName =
    profile.user?.email?.split('@')[0] ||
    profile.title ||
    profile.slug ||
    'Verified Specialist';
  const initials = displayName
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'VS';
  const hourlyRate = profile.hourlyRate ? Number(profile.hourlyRate) : 0;
  const rating = Number(profile.rating || 5.0);
  const totalReviews = profile.totalReviews || 0;
  const earned = profile.earnings ? Number(profile.earnings) : 0;
  const success = profile.successRate || 100;

  return (
    <article className="p-6 rounded-md bg-surface-elevated border border-outline hover:border-outline-strong transition-colors duration-state-change flex flex-col justify-between gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-dark-surface text-on-dark-surface flex items-center justify-center shrink-0 font-title text-title-md">
              {initials}
            </div>

            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  href={`/freelancers/${profile.slug || profile.id}`}
                  className="font-title text-title-lg text-on-surface hover:text-primary capitalize truncate"
                >
                  {displayName.replace('.', ' ')}
                </Link>
                <span className="font-label text-label-md text-primary inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">verified</span>
                  KYB
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-muted mt-0.5">
                {profile.title || 'Industrial Compliance & QA Specialist'}
              </p>
              <div className="flex flex-wrap items-center gap-2 font-body text-body-sm text-on-surface-muted mt-1.5 tabular-nums">
                <span className="text-on-surface font-semibold">{success}% Job Success</span>
                <span>·</span>
                <span className="text-on-surface">{rating.toFixed(1)}★ ({totalReviews})</span>
                <span>·</span>
                <span>{formatCurrency(earned)} settled</span>
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 tabular-nums">
            {hourlyRate > 0 ? (
              <span className="font-title text-title-lg text-on-surface">
                {formatCurrency(hourlyRate)} <span className="font-body text-body-sm text-on-surface-muted">/ hr</span>
              </span>
            ) : (
              <span className="font-label text-label-md text-primary">Fixed &amp; Hourly</span>
            )}
          </div>
        </div>

        <p className="font-body text-body-md text-on-surface-muted leading-relaxed line-clamp-2">
          {profile.description || 'Experienced specialist certified for industrial inspections, compliance auditing, and escrow deliverables.'}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {profile.skills.slice(0, 5).map((s) => (
            <span
              key={s}
              className="px-2.5 py-0.5 rounded-sm bg-surface-secondary border border-outline font-label text-label-md text-on-surface"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-outline flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/freelancers/${profile.slug || profile.id}`}
          className="px-4 py-2 rounded-full border border-outline bg-surface-elevated hover:border-outline-strong font-label text-label-md text-on-surface transition-colors duration-state-change"
        >
          View Profile
        </Link>
        <Link
          href={`/freelancers/${profile.slug || profile.id}`}
          className="px-5 py-2 rounded-full bg-dark-surface hover:bg-primary text-on-dark-surface font-label text-label-md transition-colors duration-state-change"
        >
          {isFreelancer ? 'View Dossier' : 'Invite to Tender ↗'}
        </Link>
      </div>
    </article>
  );
}
