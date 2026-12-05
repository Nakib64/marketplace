import { Metadata } from 'next';
import { Suspense } from 'react';
import { WorkroomsView } from '@/features/messages/components/WorkroomsView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Messages & Order Workrooms | ${BRAND.name}`,
  description: 'Secure buyer-supplier messaging threads, file attachments, and milestone delivery handovers.',
};

export default function DashboardMessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full h-[calc(100vh-4rem)] bg-surface items-center justify-center text-sm text-on-surface-muted">
          Loading workroom conversations...
        </div>
      }
    >
      <WorkroomsView />
    </Suspense>
  );
}
