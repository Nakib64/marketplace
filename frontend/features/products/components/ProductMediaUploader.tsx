'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { UploadCloud, FileText, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { productsApi } from '../api/productsApi';
import type { ProductAngleTag, ProductImageItem } from '../types/product.types';
import { resolveMediaUrl } from '../utils/tierPricing';

interface ProductMediaUploaderProps {
  images: Array<Omit<ProductImageItem, 'id'>>;
  specSheetUrl?: string;
  onChangeImages: (next: Array<Omit<ProductImageItem, 'id'>>) => void;
  onChangeSpecSheet: (url: string | undefined) => void;
}

const ANGLE_TAGS: ProductAngleTag[] = ['STUDIO', 'DETAIL', 'PACKAGING', 'FACTORY'];

export function ProductMediaUploader({ images, specSheetUrl, onChangeImages, onChangeSpecSheet }: ProductMediaUploaderProps) {
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingSpec, setUploadingSpec] = useState(false);

  const handleSelectImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    const remaining = 8 - images.length;
    if (remaining <= 0) return toast.error('Maximum 8 product images allowed per SKU.');
    try {
      setUploadingImages(true);
      const uploaded = await productsApi.uploadProductImages(selected.slice(0, remaining));
      const appended = uploaded.map((file, idx) => ({
        url: file.url,
        thumbnailUrl: file.thumbnailUrl,
        blurDataUrl: file.blurDataUrl,
        angleTag: (images.length === 0 && idx === 0 ? 'STUDIO' : 'DETAIL') as ProductAngleTag,
        sortOrder: images.length + idx,
      }));
      onChangeImages([...images, ...appended]);
      toast.success(`Uploaded ${uploaded.length} studio photo(s).`);
    } catch {
      toast.error('Failed to upload product images. Allowed: JPEG, PNG, WebP, AVIF.');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleSelectSpec = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingSpec(true);
      const res = await productsApi.uploadSpecSheet(file);
      onChangeSpecSheet(res.url);
      toast.success('Technical spec sheet uploaded.');
    } catch {
      toast.error('Spec sheet upload failed (PDF or image <= 15MB).');
    } finally {
      setUploadingSpec(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-5 rounded-2xl bg-white border border-[#141413]/10 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-medium text-[#141413]">Studio Photography (Up to 8)</h2>
          <p className="text-xs text-[#63615B]">Upload 4:5 studio frames, detail closeups, and packaging views.</p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-4 py-2 text-xs font-medium cursor-pointer hover:bg-[#262523]">
          <UploadCloud className="w-4 h-4" />
          {uploadingImages ? 'Uploading...' : 'Add Photos'}
          <input type="file" multiple accept="image/*" onChange={handleSelectImages} className="hidden" disabled={uploadingImages} />
        </label>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {images.map((img, idx) => (
            <div key={`${img.url}-${idx}`} className="rounded-xl border border-[#141413]/10 bg-[#FAF9F6] p-2 space-y-2">
              <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-[#F4F3EF]">
                <Image src={resolveMediaUrl(img.thumbnailUrl || img.url)} alt={`Angle ${idx + 1}`} fill sizes="160px" className="object-cover" />
                <button
                  type="button"
                  onClick={() => onChangeImages(images.filter((_, i) => i !== idx).map((item, i) => ({ ...item, sortOrder: i })))}
                  className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white/90 text-[#A63428] cursor-pointer"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <select
                value={img.angleTag}
                onChange={(e) => onChangeImages(images.map((item, i) => (i === idx ? { ...item, angleTag: e.target.value as ProductAngleTag } : item)))}
                className="w-full rounded-lg border border-[#141413]/12 bg-white px-2 py-1 text-[11px] font-medium"
              >
                {ANGLE_TAGS.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2 border-t border-[#141413]/8 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#63615B] flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#8B6B43]" />
          {specSheetUrl ? 'Technical PDF Spec Sheet attached' : 'Optional Technical Spec Sheet (PDF <= 15MB)'}
        </div>
        <label className="inline-flex items-center gap-2 rounded-full border border-[#141413]/20 px-4 py-2 text-xs font-medium text-[#141413] cursor-pointer hover:bg-[#F4F3EF]">
          {uploadingSpec ? 'Uploading...' : specSheetUrl ? 'Replace Spec PDF' : 'Upload Spec Sheet'}
          <input type="file" accept="application/pdf,image/*" onChange={handleSelectSpec} className="hidden" disabled={uploadingSpec} />
        </label>
      </div>
    </div>
  );
}
