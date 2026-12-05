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

export function RfqClarificationsPanel({ rfqId, rfqSlug, clarifications, canAsk }: RfqClarificationsPanelProps) {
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
    <div className="rounded-2xl bg-white border border-[#141413]/10 p-6 space-y-4">
      <h2 className="font-serif text-xl font-medium text-[#141413]">Tender Q&A Clarifications</h2>
      {clarifications.length ? (
        <div className="space-y-3">
          {clarifications.map((c) => (
            <div key={c.id} className="rounded-xl bg-[#FAF9F6] p-4 space-y-1.5 text-xs">
              <p className="font-medium text-[#141413]">
                Q ({c.supplierOrg.tradeName || c.supplierOrg.legalName}): {c.question}
              </p>
              {c.answer && <p className="text-[#1B3B32]">A: {c.answer}</p>}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[#63615B]">No supplier clarifications posted yet.</p>
      )}
      {canAsk && (
        <form onSubmit={handleAsk} className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask specification, tolerance, or delivery question..."
            className="flex-1 rounded-full border border-[#141413]/14 px-4 py-2 text-xs"
          />
          <Button type="submit" size="sm" leftIcon={<Send className="w-3.5 h-3.5" />}>Ask</Button>
        </form>
      )}
    </div>
  );
}
