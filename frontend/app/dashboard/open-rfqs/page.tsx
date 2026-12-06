import type { Metadata } from 'next';
import { OpenRfqsDirectoryView } from '@/features/rfqs/components/OpenRfqsDirectoryView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Open BOQ RFQs & Sealed Tenders | ${BRAND.name}`,
  description:
    'Inspect multi-line industrial buying tenders and submit itemized proforma bids backed by USD milestone escrow.',
};

export default function DashboardOpenRfqsPage() {
  return <OpenRfqsDirectoryView />;
}
