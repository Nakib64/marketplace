'use client';

import React from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { organizationsApi } from '../api/organizationsApi';
import type { KybDocumentItem } from '../types/organization.types';
import { KybUploadForm } from './KybUploadForm';

export function KybDocumentsPanel({
  documents,
  onChanged,
}: {
  documents: KybDocumentItem[];
  onChanged: () => void;
}) {
  const handleDelete = async (id: string) => {
    try {
      await organizationsApi.deleteKybDocument(id);
      toast.success('Document removed.');
      onChanged();
    } catch {
      toast.error('Verified documents cannot be deleted.');
    }
  };

  const handlePreview = async (id: string) => {
    try {
      const blob = await organizationsApi.fetchKybDocumentBlob(id);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      toast.error('Could not load private KYB document.');
    }
  };

  return (
    <section className="p-6 rounded-md border border-outline bg-surface-elevated flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <p className="font-label text-label-sm uppercase text-coral-text">KYB COMPLIANCE VAULT</p>
        <h2 className="font-headline text-headline-sm text-on-surface">KYB Compliance Dossier</h2>
      </div>

      <KybUploadForm onSubmitted={onChanged} />

      <div className="flex flex-col divide-y divide-outline">
        {documents.map((doc) => (
          <div key={doc.id} className="py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">description</span>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface">{doc.title}</span>
                <span className="font-body text-body-sm text-on-surface-muted">
                  {doc.docType} {doc.documentNumber ? `· ${doc.documentNumber}` : ''}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'font-label text-label-md px-2.5 py-0.5 rounded-full',
                  doc.status === 'VERIFIED'
                    ? 'bg-jade-tint text-jade-text'
                    : doc.status === 'REJECTED'
                      ? 'bg-coral-tint text-coral-text'
                      : 'bg-saffron-tint text-saffron-text'
                )}
              >
                {doc.status}
              </span>
              <button
                type="button"
                onClick={() => handlePreview(doc.id)}
                aria-label="Preview document"
                className="p-1.5 rounded-sm text-on-surface-muted hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">visibility</span>
              </button>
              {doc.status !== 'VERIFIED' && (
                <button
                  type="button"
                  onClick={() => handleDelete(doc.id)}
                  aria-label="Remove document"
                  className="p-1.5 rounded-sm text-on-surface-muted hover:text-coral-text cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                </button>
              )}
            </div>
          </div>
        ))}
        {documents.length === 0 && (
          <p className="py-4 font-body text-body-sm text-on-surface-muted">
            No KYB documents submitted yet.
          </p>
        )}
      </div>
    </section>
  );
}
