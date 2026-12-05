import type { Metadata } from 'next';
import { JobsDirectoryTable } from '@/components/jobs/JobsDirectoryTable';
import { Tag } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Textiles & RMG Trim Scopes | Meridian Admin',
  description: 'Audit textile lab dips, OEKO-TEX garment inspection scopes, and woven trim contracts.',
};

export default function TextilesJobsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-outline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Tag className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight text-on-surface">Textiles &amp; RMG Trim Scopes</h1>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Audit woven twill verification, AQL 2.5 garment inspection lots, and trim compliance briefs.
          </p>
        </div>
      </div>

      <JobsDirectoryTable initialCategory="Textiles" nicheTitle="Textiles" />
    </div>
  );
}
