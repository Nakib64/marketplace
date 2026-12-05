'use client';

import React from 'react';
import { WorkroomMessage } from '../types/messageTypes';

interface WorkroomMessageBubbleProps {
  message: WorkroomMessage;
}

export const WorkroomMessageBubble: React.FC<WorkroomMessageBubbleProps> = ({ message }) => {
  if (message.isMilestoneDeliverable) {
    return (
      <div className="flex items-start gap-3 max-w-xl">
        <div className="w-8 h-8 rounded-full bg-surface-secondary flex items-center justify-center font-label text-label-md text-primary shrink-0 border border-outline">
          {message.senderAvatar}
        </div>
        <div className="flex flex-col gap-1 flex-1">
          <div className="flex items-center gap-2 font-label text-label-md">
            <span className="text-on-surface">{message.senderName}</span>
            <span className="text-on-surface-muted tabular-nums">{message.timestamp}</span>
          </div>

          <div className="p-4 rounded-md bg-surface-elevated border border-outline flex flex-col gap-2">
            <div className="flex items-center gap-2 text-primary font-label text-label-md">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">task_alt</span>
              <span>Work Deliverable Submitted</span>
            </div>
            <h4 className="font-title text-title-md text-on-surface">
              {message.deliverableTitle}
            </h4>
            <p className="font-body text-body-sm text-on-surface-muted leading-relaxed">
              {message.deliverableNote || 'Deliverable files have been submitted for your review.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isMe = message.isMe;

  return (
    <div className={`max-w-lg flex flex-col gap-1 ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
      <div className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted tabular-nums">
        {!isMe && <span className="text-on-surface">{message.senderName}</span>}
        <span>{message.timestamp}</span>
        {isMe && <span className="material-symbols-outlined text-primary text-[14px]" aria-hidden="true">done_all</span>}
      </div>

      <div
        className={`p-4 rounded-md font-body text-body-md leading-relaxed break-words ${
          isMe
            ? 'bg-dark-surface text-on-dark-surface'
            : 'bg-surface-elevated text-on-surface border border-outline'
        }`}
      >
        {message.text}
      </div>
    </div>
  );
};
