import type { Metadata } from 'next';
import { SkillsManager } from '@/components/skills/SkillsManager';

export const metadata: Metadata = {
  title: 'QA & ISO Compliance Specs | Meridian Admin',
  description: 'Manage ISO 9001, AQL 2.5 inspection, and BIFMA industrial quality specification tags.',
};

export default function ComplianceSkillsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <SkillsManager initialDomain="Compliance" domainTitle="QA &amp; ISO Compliance" />
    </div>
  );
}
