'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { organizationsApi } from '../api/organizationsApi';
import type { KybDocType } from '../types/organization.types';

const DOC_OPTIONS: Array<{ value: KybDocType; label: string }> = [
  { value: 'TRADE_LICENSE', label: 'Trade License' },
  { value: 'TIN', label: 'e-TIN Certificate' },
  { value: 'VAT_BIN', label: 'VAT / BIN Registration' },
  { value: 'BANK_SOLVENCY', label: 'Bank Solvency Letter' },
  { value: 'ISO_CERT', label: 'ISO Quality Certification' },
  { value: 'BSTI_CERT', label: 'BSTI / Regulatory Certificate' },
];

export function KybUploadForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [docType, setDocType] = useState<KybDocType>('TRADE_LICENSE');
  const [title, setTitle] = useState('');
  const [docNumber, setDocNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title.trim()) {
      toast.error('Select a PDF/image file and enter a document title.');
      return;
    }
    try {
      setSubmitting(true);
      const uploaded = await organizationsApi.uploadDocumentFile(file);
      await organizationsApi.submitKybDocument({
        docType,
        title: title.trim(),
        fileUrl: uploaded.url,
        documentNumber: docNumber.trim() || undefined,
      });
      toast.success('KYB document submitted for verification.');
      setTitle('');
      setDocNumber('');
      setFile(null);
      onSubmitted();
    } catch {
      toast.error('Failed to upload KYB document. Allowed: PDF, JPEG, PNG, WebP (<=15MB).');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleUpload}
      className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-surface-secondary p-5 rounded-sm border border-dashed border-outline-strong"
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor="kyb-doc-type" className="font-label text-label-md text-on-surface">
          Document Type
        </label>
        <select
          id="kyb-doc-type"
          value={docType}
          onChange={(e) => setDocType(e.target.value as KybDocType)}
          className="h-[46px] px-3.5 rounded-sm border border-outline bg-surface-elevated text-body-md text-on-surface focus:border-primary focus:outline-none"
        >
          {DOC_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <Input label="Document Title *" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. DNCC Trade License 2026" />
      <Input label="Registration / Reference No." value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="Optional ID" />
      <div className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-on-surface">PDF or Scan (max 15MB)</span>
        <input
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full font-body text-body-sm text-on-surface-muted file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-dark-surface file:text-on-dark-surface file:font-label file:text-label-md cursor-pointer"
        />
      </div>
      <div className="md:col-span-2 flex justify-end">
        <Button
          type="submit"
          variant="secondary"
          isLoading={submitting}
          leftIcon={<span className="material-symbols-outlined text-[18px]" aria-hidden="true">upload_file</span>}
        >
          Upload KYB Document
        </Button>
      </div>
    </form>
  );
}
