'use client';

import React from 'react';
import { Eye, FileCheck2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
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
    <div className="rounded-2xl border border-[#141413]/8 bg-white p-6 space-y-6">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B6B43]">
          KYB Compliance Vault
        </p>
        <h3 className="font-serif text-2xl font-medium text-[#141413]">Verification Documents</h3>
      </div>

      <KybUploadForm onSubmitted={onChanged} />

      <div className="divide-y divide-[#141413]/8">
        {documents.map((doc) => (
          <div key={doc.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FileCheck2 className="w-4 h-4 text-[#1B3B32]" />
              <div>
                <p className="text-sm font-medium text-[#141413]">{doc.title}</p>
                <p className="text-xs text-[#63615B]">
                  {doc.docType} {doc.documentNumber ? `· ${doc.documentNumber}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={doc.status === 'VERIFIED' ? 'success' : doc.status === 'REJECTED' ? 'danger' : 'warning'} withDot>
                {doc.status}
              </Badge>
              <button
                type="button"
                onClick={() => handlePreview(doc.id)}
                aria-label="Preview document"
                className="p-1.5 text-[#63615B] hover:text-[#141413] cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </button>
              {doc.status !== 'VERIFIED' && (
                <button
                  type="button"
                  onClick={() => handleDelete(doc.id)}
                  aria-label="Remove document"
                  className="p-1.5 text-[#63615B] hover:text-[#A63428] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        ))}
        {documents.length === 0 && (
          <p className="py-4 text-xs text-[#63615B]">No KYB documents submitted yet.</p>
        )}
      </div>
    </div>
  );
}
