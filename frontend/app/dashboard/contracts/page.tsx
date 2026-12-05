import { redirect } from 'next/navigation';

export default function DashboardContractsIndexPage() {
  redirect('/dashboard/orders');
}
