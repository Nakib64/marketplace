import type { Metadata } from 'next';
import { JobsDirectoryTable } from '@/components/jobs/JobsDirectoryTable';
import { Sliders } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Industrial Hardware Scopes | Meridian Admin',
  description: 'Audit CNC alloy fastener specifications, SS316 metallurgy tests, and factory machinery scopes.',
};

export default function HardwareJobsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-outline pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight text-on-surface">Industrial Hardware Scopes</h1>
          </div>
          <p className="text-xs text-on-surface-variant mt-1">
            Audit ANSI flange testing, CNC fastener tooling, and factory utility maintenance requests.
          </p>
        </div>
      </div>

      <JobsDirectoryTable initialCategory="Hardware" nicheTitle="Hardware" />
    </div>
  );
}
