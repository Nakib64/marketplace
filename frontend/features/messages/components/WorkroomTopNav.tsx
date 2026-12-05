'use client';

import React from 'react';
import Link from 'next/link';

interface WorkroomTopNavProps {
  activeTitle: string;
}

export const WorkroomTopNav: React.FC<WorkroomTopNavProps> = ({ activeTitle }) => {
  return (
    <section className="w-full px-4 sm:px-6 py-2.5 bg-surface-elevated border-b border-outline flex items-center justify-between font-body text-body-sm">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap text-on-surface-muted font-label">
        <Link href="/dashboard" className="hover:text-on-surface transition-colors">Workspace</Link>
        <span>/</span>
        <span>Secure Workrooms</span>
        <span>/</span>
        <span className="text-on-surface flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-jade" />
          {activeTitle}
        </span>
      </nav>

      <div className="hidden sm:flex items-center gap-2 font-label text-label-sm">
        <span className="px-2.5 py-0.5 rounded-sm bg-surface-secondary text-on-surface-muted border border-outline">
          <strong className="text-primary">MERIDIAN</strong> Escrow Workroom
        </span>
      </div>
    </section>
  );
};
