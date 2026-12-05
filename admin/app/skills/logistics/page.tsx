import type { Metadata } from 'next';
import { SkillsManager } from '@/components/skills/SkillsManager';

export const metadata: Metadata = {
  title: 'Logistics & ERP Specs | Meridian Admin',
  description: 'Manage Incoterms freight, customs HS classification, and supply chain ERP integration specs.',
};

export default function LogisticsSkillsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <SkillsManager initialDomain="Logistics" domainTitle="Logistics &amp; ERP" />
    </div>
  );
}
