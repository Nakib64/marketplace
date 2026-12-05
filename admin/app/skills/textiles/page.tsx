import type { Metadata } from 'next';
import { SkillsManager } from '@/components/skills/SkillsManager';

export const metadata: Metadata = {
  title: 'Textiles & OEKO-TEX Specs | Meridian Admin',
  description: 'Manage garment weave standards, GSM tolerances, and OEKO-TEX compliance specs.',
};

export default function TextilesSkillsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <SkillsManager initialDomain="Textiles" domainTitle="Textiles &amp; RMG" />
    </div>
  );
}
