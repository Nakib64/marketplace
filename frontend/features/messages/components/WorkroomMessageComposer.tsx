'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';

interface WorkroomMessageComposerProps {
  onSendMessage: (text: string) => Promise<void>;
}

export const WorkroomMessageComposer: React.FC<WorkroomMessageComposerProps> = ({
  onSendMessage,
}) => {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!text.trim() || isSending) return;
    setIsSending(true);
    try {
      await onSendMessage(text);
      setText('');
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t border-outline bg-surface-elevated flex flex-col gap-2.5 shrink-0">
      <div className="px-3 py-1.5 rounded-sm bg-saffron-tint text-saffron-text">
        <span className="font-body text-body-sm">
          Anti-Circumvention Notice: Keep all PO amendments and payments inside MERIDIAN escrow to preserve protection.
        </span>
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => toast.info('File attachment dialog opened')}
          className="h-11 w-11 rounded-full border border-outline bg-surface text-on-surface-muted hover:text-on-surface flex items-center justify-center shrink-0 cursor-pointer"
          title="Attach file"
          aria-label="Attach file"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">attach_file</span>
        </button>

        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a message inside escrow workroom..."
          className="flex-1 min-h-[44px] max-h-28 px-4 py-2.5 rounded-full bg-surface border border-outline text-body-sm text-on-surface placeholder:text-on-surface-muted resize-none focus:outline-none focus:border-primary"
        />

        <button
          type="submit"
          disabled={isSending || !text.trim()}
          className="h-11 px-6 rounded-full bg-primary hover:bg-primary-hover disabled:opacity-45 text-on-primary font-label text-label-lg transition-colors duration-state-change shrink-0 cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  );
};
