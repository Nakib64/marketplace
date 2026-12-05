'use client';

import React, { useState } from 'react';
import Image from 'next/image';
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

export function ProductMediaUploader({
  images,
  specSheetUrl,
  onChangeImages,
  onChangeSpecSheet,
}: ProductMediaUploaderProps) {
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
    <section className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="font-headline text-headline-sm text-on-surface">
            2. Studio Photography (Up to 8 Images)
          </h2>
          <p className="font-body text-body-sm text-on-surface-muted">
            Upload 4:5 studio frames, detail closeups, and export packaging views.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-full bg-dark-surface text-on-dark-surface px-4 py-2 font-label text-label-md hover:bg-primary transition-colors duration-state-change cursor-pointer">
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">cloud_upload</span>
          {uploadingImages ? 'Uploading...' : 'Add Photos'}
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleSelectImages}
            className="hidden"
            disabled={uploadingImages}
          />
        </label>
      </div>

      {images.length === 0 ? (
        <label className="p-8 rounded-sm border border-dashed border-outline-strong bg-surface-secondary flex flex-col items-center justify-center gap-2 text-center cursor-pointer hover:border-primary transition-colors duration-state-change">
          <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">cloud_upload</span>
          <span className="font-title text-title-md text-on-surface">Select studio product photos</span>
          <span className="font-body text-body-sm text-on-surface-muted">PNG, JPG, WebP up to 10MB each</span>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleSelectImages}
            className="hidden"
            disabled={uploadingImages}
          />
        </label>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {images.map((img, idx) => (
            <div
              key={`${img.url}-${idx}`}
              className="rounded-sm border border-outline bg-surface-secondary p-2 flex flex-col gap-2"
            >
              <div className="relative aspect-[4/5] rounded-sm overflow-hidden bg-surface-elevated">
                <Image
                  src={resolveMediaUrl(img.thumbnailUrl || img.url)}
                  alt={`Angle ${idx + 1}`}
                  fill
                  sizes="160px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    onChangeImages(
                      images.filter((_, i) => i !== idx).map((item, i) => ({ ...item, sortOrder: i }))
                    )
                  }
                  className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-surface-elevated border border-outline text-coral-text flex items-center justify-center cursor-pointer"
                  aria-label="Remove image"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">delete</span>
                </button>
              </div>
              <select
                value={img.angleTag}
                onChange={(e) =>
                  onChangeImages(
                    images.map((item, i) =>
                      i === idx ? { ...item, angleTag: e.target.value as ProductAngleTag } : item
                    )
                  )
                }
                className="w-full rounded-sm border border-outline bg-surface-elevated px-2 py-1 font-label text-label-sm text-on-surface"
              >
                {ANGLE_TAGS.map((tag) => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      <div className="pt-3 border-t border-outline flex flex-wrap items-center justify-between gap-3">
        <div className="font-body text-body-sm text-on-surface-muted flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">description</span>
          {specSheetUrl ? 'Technical PDF Spec Sheet attached ✓' : 'Optional Technical Spec Sheet (PDF <= 15MB)'}
        </div>
        <label className="inline-flex items-center gap-2 rounded-full border border-outline bg-surface-elevated px-4 py-2 font-label text-label-md text-on-surface hover:border-outline-strong cursor-pointer transition-colors duration-state-change">
          {uploadingSpec ? 'Uploading...' : specSheetUrl ? 'Replace Spec PDF' : 'Upload Spec Sheet'}
          <input
            type="file"
            accept="application/pdf,image/*"
            onChange={handleSelectSpec}
            className="hidden"
            disabled={uploadingSpec}
          />
        </label>
      </div>
    </section>
  );
}
