'use client';

import React, { useState } from 'react';
import { UploadCloud } from 'lucide-react';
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
    <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F4F3EF] p-4 rounded-xl">
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#141413]">Document Type</label>
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value as KybDocType)}
          className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm"
        >
          {DOC_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <Input label="Document Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. DNCC Trade License 2026" />
      <Input label="Registration / Reference No." value={docNumber} onChange={(e) => setDocNumber(e.target.value)} placeholder="Optional ID" />
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#141413]">PDF or Scan (max 15MB)</label>
        <input
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full text-xs text-[#63615B] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#141413] file:text-[#FAF9F6] file:text-xs cursor-pointer"
        />
      </div>
      <div className="md:col-span-2">
        <Button type="submit" isLoading={submitting} leftIcon={<UploadCloud className="w-4 h-4" />}>
          Submit KYB Document
        </Button>
      </div>
    </form>
  );
}
