import type { Metadata } from 'next';
import { OpenRfqsDirectoryView } from '@/features/rfqs/components/OpenRfqsDirectoryView';
import { BRAND } from '@/lib/brand';

export const metadata: Metadata = {
  title: `Open B2B Tenders & BOQ RFQs | ${BRAND.name}`,
  description: 'Browse open multi-line Bill of Quantities RFQs from verified corporate buyers.',
};

export default function OpenRfqsPage() {
  return <OpenRfqsDirectoryView />;
}
