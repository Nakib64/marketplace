'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { WorkroomChannel } from '../types/messageTypes';

interface WorkroomChannelSidebarProps {
  channels: WorkroomChannel[];
  activeChannelId: string;
  onSelectChannel: (id: string) => void;
}

export const WorkroomChannelSidebar: React.FC<WorkroomChannelSidebarProps> = ({
  channels,
  activeChannelId,
  onSelectChannel,
}) => {
  const [search, setSearch] = useState('');

  const filteredChannels = channels.filter(
    (c) =>
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.contactName.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="w-full md:w-[320px] lg:w-[340px] shrink-0 bg-surface-elevated border-r border-outline flex flex-col justify-between overflow-hidden">
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Sidebar Header */}
        <div className="p-5 flex flex-col gap-3 border-b border-outline">
          <div className="flex items-center justify-between">
            <h1 className="font-headline text-headline-sm text-on-surface">Project Workrooms</h1>
            <span className="font-label text-label-md text-on-surface-muted tabular-nums">
              {channels.length} {channels.length === 1 ? 'chat' : 'chats'}
            </span>
          </div>

          <div className="relative w-full">
            <span
              className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-muted text-[18px] pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search PO # or supplier..."
              className="w-full h-10 pl-9 pr-3 rounded-sm bg-surface text-on-surface placeholder:text-on-surface-muted text-body-sm focus:outline-none focus:border-primary border border-outline transition-colors duration-state-change"
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-outline">
          {filteredChannels.length === 0 ? (
            <div className="p-6 text-center font-body text-body-sm text-on-surface-muted">
              No conversations found.
            </div>
          ) : (
            filteredChannels.map((channel) => {
              const isActive = channel.id === activeChannelId;
              return (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => onSelectChannel(channel.id)}
                  className={cn(
                    'w-full text-left p-4 flex items-start gap-3 transition-colors duration-state-change relative cursor-pointer',
                    isActive ? 'bg-surface-secondary' : 'hover:bg-surface-secondary/60'
                  )}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                  )}

                  {/* Avatar */}
                  <div className="relative w-10 h-10 rounded-full bg-surface-secondary flex items-center justify-center shrink-0 font-label text-label-md text-primary border border-outline">
                    {channel.avatarText}
                    {channel.isOnline && (
                      <span className="w-2.5 h-2.5 rounded-full bg-jade ring-2 ring-surface-elevated absolute bottom-0 right-0" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2 mb-0.5">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {channel.contactName}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-muted shrink-0 tabular-nums">
                        {channel.timestamp}
                      </span>
                    </div>

                    <div className="font-label text-label-md text-primary truncate mb-1">
                      {channel.title}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <p className="font-body text-body-sm text-on-surface-muted truncate">
                        {channel.lastMessage}
                      </p>
                      {Boolean(channel.unreadCount && channel.unreadCount > 0) && (
                        <span className="min-w-5 h-5 px-1.5 rounded-full bg-coral text-on-coral font-label text-label-md flex items-center justify-center shrink-0 tabular-nums">
                          {channel.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
};
