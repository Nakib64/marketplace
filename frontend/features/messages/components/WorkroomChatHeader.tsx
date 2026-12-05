'use client';

import React from 'react';
import Link from 'next/link';
import { WorkroomChannel } from '../types/messageTypes';

interface WorkroomChatHeaderProps {
  channel: WorkroomChannel;
}

export const WorkroomChatHeader: React.FC<WorkroomChatHeaderProps> = ({ channel }) => {
  return (
    <div className="px-5 py-4 bg-surface-elevated border-b border-outline flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-10 h-10 rounded-full bg-dark-surface text-on-dark-surface flex items-center justify-center font-label text-label-md shrink-0">
          {channel.avatarText}
          {channel.isOnline && (
            <span className="w-2.5 h-2.5 rounded-full bg-jade ring-2 ring-surface-elevated absolute bottom-0 right-0" />
          )}
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-title text-title-lg text-on-surface truncate">
              {channel.contactName}
            </span>
            <span className="font-label text-label-md text-on-surface-muted">
              • {channel.contactRole || 'Counterparty'}
            </span>
          </div>
          <span className="font-body text-body-sm text-on-surface-muted truncate">
            {channel.title} · Escrow-Protected Workroom
          </span>
        </div>
      </div>

      <Link
        href={`/dashboard/contracts/${channel.id}`}
        className="px-4 py-2 rounded-full border border-outline bg-surface-elevated hover:border-outline-strong text-on-surface font-label text-label-md transition-colors duration-state-change flex items-center gap-1.5 shrink-0"
      >
        <span>View Contract</span>
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_outward</span>
      </Link>
    </div>
  );
};
