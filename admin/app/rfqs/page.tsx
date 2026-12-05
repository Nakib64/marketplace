import type { Metadata } from 'next';
import { FileText } from 'lucide-react';
import { AdminRfqsModerationView } from '@/components/catalog/AdminRfqsModerationView';

export const metadata: Metadata = {
  title: 'B2B RFQs & Quotes | Banglance Admin',
  description: 'Review corporate RFQs, monitor supplier quote activity, and moderate flagged sourcing tenders.',
};

export default function AdminRfqsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="border-b border-outline-variant pb-5">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold tracking-tight text-on-surface">B2B Sourcing RFQs &amp; Quotes</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1">
          Inspect open procurement tenders, supplier quotes, and flag off-platform circumvention attempts.
        </p>
      </div>
      <AdminRfqsModerationView />
    </div>
  );
}
