import type { Metadata } from 'next';
import { JobsDirectoryTable } from '@/components/jobs/JobsDirectoryTable';
import { Layers } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Packaging & Corrugated Scopes | Meridian Admin',
  description: 'Audit corrugated carton tooling, packaging QC scopes, and custom dieline requests.',
};

export default function PackagingJobsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-outline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight text-on-surface">Packaging &amp; Corrugated Scopes</h1>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Audit structural carton engineering, FSC liner specifications, and poly mailer production requests.
          </p>
        </div>
      </div>

      <JobsDirectoryTable initialCategory="Packaging" nicheTitle="Packaging" />
    </div>
  );
}
