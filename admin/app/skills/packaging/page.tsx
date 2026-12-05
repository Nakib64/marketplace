import type { Metadata } from 'next';
import { SkillsManager } from '@/components/skills/SkillsManager';

export const metadata: Metadata = {
  title: 'Packaging & CAD Specs | Meridian Admin',
  description: 'Manage corrugated ECT ratings, structural CAD dielines, and export packaging specs.',
};

export default function PackagingSkillsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <SkillsManager initialDomain="Packaging" domainTitle="Packaging &amp; CAD" />
    </div>
  );
}
