'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { rfqsApi } from '../api/rfqsApi';
import type { RfqClarificationItem } from '../types/rfq.types';

interface RfqClarificationsPanelProps {
  rfqId: string;
  rfqSlug: string;
  clarifications: RfqClarificationItem[];
  canAsk: boolean;
}

export function RfqClarificationsPanel({
  rfqId,
  rfqSlug,
  clarifications,
  canAsk,
}: RfqClarificationsPanelProps) {
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState('');

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    try {
      await rfqsApi.askClarification(rfqId, question);
      setQuestion('');
      await queryClient.invalidateQueries({ queryKey: ['rfqs', 'detail', rfqSlug] });
      toast.success('Clarification posted to buyer procurement team.');
    } catch {
      toast.error('Join or switch to a supplier organization to post tender questions.');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h2 className="font-headline text-headline-md text-on-surface">
        Public Clarifications Q&amp;A
      </h2>
      <div className="border border-outline rounded-md bg-surface-elevated divide-y divide-outline">
        {clarifications.length ? (
          clarifications.map((c) => (
            <div key={c.id} className="p-6 flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Q · {(c.supplierOrg.tradeName || c.supplierOrg.legalName).toUpperCase()}
              </span>
              <p className="font-title text-title-md text-on-surface">{c.question}</p>
              {c.answer && (
                <p className="font-body text-body-sm text-on-surface-muted">
                  <strong className="text-jade-text">Buyer Response:</strong> {c.answer}
                </p>
              )}
            </div>
          ))
        ) : (
          <div className="p-6 font-body text-body-sm text-on-surface-muted">
            No supplier clarifications posted yet.
          </div>
        )}
      </div>
      {canAsk && (
        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask specification, tolerance, or delivery question..."
            className="flex-1 rounded-full border border-outline-strong bg-surface-elevated px-4 py-2.5 font-body text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <Button type="submit" size="sm" leftIcon={<Send className="w-3.5 h-3.5" />}>
            Ask
          </Button>
        </form>
      )}
    </div>
  );
}
