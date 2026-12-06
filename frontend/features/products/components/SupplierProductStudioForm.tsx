'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { productsApi } from '../api/productsApi';
import { usePublicCategories } from '../hooks/useProducts';
import type { Incoterms, PriceTierItem, ProductImageItem } from '../types/product.types';
import { ProductMediaUploader } from './ProductMediaUploader';
import { PriceTiersEditor } from './PriceTiersEditor';
import { SpecificationsEditor, type SpecPair } from './SpecificationsEditor';

export function SupplierProductStudioForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: categories = [] } = usePublicCategories();
  const [form, setForm] = useState({
    title: '',
    sku: '',
    categoryId: '',
    materialOrSpec: '',
    shortSummary: '',
    unitOfMeasure: 'piece',
    moq: 500,
    leadTimeDays: 10,
    incoterms: 'EXW' as Incoterms,
    sampleAvailable: false,
    samplePrice: '',
  });
  const [images, setImages] = useState<Array<Omit<ProductImageItem, 'id'>>>([]);
  const [specSheetUrl, setSpecSheetUrl] = useState<string | undefined>();
  const [priceTiers, setPriceTiers] = useState<Array<Omit<PriceTierItem, 'id'>>>([
    { minQty: 500, maxQty: 1999, unitPrice: 48 },
    { minQty: 2000, maxQty: null, unitPrice: 42 },
  ]);
  const [specs, setSpecs] = useState<SpecPair[]>([{ key: 'Quality Standard', value: 'ISO 9001' }]);
  const [submitting, setSubmitting] = useState(false);

  if (!activeOrgId) {
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }
  const selectedCategoryId = form.categoryId || categories[0]?.id || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId) return toast.error('Select a category first.');
    if (!images.length) return toast.error('Upload at least one 4:5 studio photograph.');
    const specRecord = Object.fromEntries(
      specs.filter((s) => s.key.trim() && s.value.trim()).map((s) => [s.key.trim(), s.value.trim()])
    );
    try {
      setSubmitting(true);
      await productsApi.createSupplierProduct({
        ...form,
        categoryId: selectedCategoryId,
        moq: Number(form.moq),
        leadTimeDays: Number(form.leadTimeDays),
        samplePrice: form.sampleAvailable && form.samplePrice ? Number(form.samplePrice) : undefined,
        specSheetUrl,
        specifications: specRecord,
        images,
        priceTiers,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['supplier-products'] }),
        queryClient.invalidateQueries({ queryKey: ['products'] }),
      ]);
      toast.success('Studio SKU published to the marketplace catalog.');
      router.push('/dashboard/catalog/manage');
    } catch {
      toast.error('Could not save product SKU. Check price tiers, unique SKU code, and organization role.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-[1040px] mx-auto flex flex-col gap-6 pb-16">
      <div className="flex flex-col gap-3 pb-6 border-b border-outline">
        <Link
          href="/dashboard/catalog/manage"
          className="inline-flex items-center gap-1.5 text-on-surface-muted hover:text-on-surface w-fit"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</span>
          <span className="font-label text-label-md">Back to Studio Catalog</span>
        </Link>
        <p className="font-label text-label-sm uppercase text-coral-text">STUDIO CATALOG ONBOARDING</p>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Publish Factory-Direct SKU
        </h1>
      </div>

      {/* Section 1: Core SKU Identity */}
      <section className="p-6 rounded-md bg-surface-elevated border border-outline flex flex-col gap-5">
        <h2 className="font-headline text-headline-sm text-on-surface">1. Core SKU Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-title" className="font-label text-label-md text-on-surface">Product Title *</label>
            <input
              id="sku-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Double-Wall Kraft Shipping Cartons"
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-code" className="font-label text-label-md text-on-surface">SKU Code *</label>
            <input
              id="sku-code"
              type="text"
              required
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="SKU-KRF-501"
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="sku-spec" className="font-label text-label-md text-on-surface">Material / Key Spec Line *</label>
            <input
              id="sku-spec"
              type="text"
              required
              value={form.materialOrSpec}
              onChange={(e) => setForm({ ...form, materialOrSpec: e.target.value })}
              placeholder="150 GSM Virgin Kraftliner, ECT 44 lb/in, Moisture Barrier"
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-cat" className="font-label text-label-md text-on-surface">Category *</label>
            <select
              id="sku-cat"
              value={selectedCategoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-uom" className="font-label text-label-md text-on-surface">Unit of Measure *</label>
            <input
              id="sku-uom"
              type="text"
              required
              value={form.unitOfMeasure}
              onChange={(e) => setForm({ ...form, unitOfMeasure: e.target.value })}
              placeholder="piece / kg / yard / set"
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-moq" className="font-label text-label-md text-on-surface">MOQ *</label>
            <input
              id="sku-moq"
              type="number"
              min={1}
              required
              value={form.moq}
              onChange={(e) => setForm({ ...form, moq: Number(e.target.value) || 1 })}
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-lead" className="font-label text-label-md text-on-surface">Dispatch Lead Time (Days) *</label>
            <input
              id="sku-lead"
              type="number"
              min={1}
              required
              value={form.leadTimeDays}
              onChange={(e) => setForm({ ...form, leadTimeDays: Number(e.target.value) || 1 })}
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sku-inco" className="font-label text-label-md text-on-surface">Incoterms *</label>
            <select
              id="sku-inco"
              value={form.incoterms}
              onChange={(e) => setForm({ ...form, incoterms: e.target.value as Incoterms })}
              className="h-11 px-3 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            >
              {(['EXW', 'FOB', 'CIF', 'DDP'] as const).map((term) => (
                <option key={term} value={term}>{term}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <label className="inline-flex items-center gap-2 font-label text-label-md text-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={form.sampleAvailable}
                onChange={(e) => setForm({ ...form, sampleAvailable: e.target.checked })}
                className="w-4 h-4 accent-primary"
              />
              Allow Single-Unit Paid Sample Orders
            </label>
            {form.sampleAvailable && (
              <input
                type="number"
                min={1}
                placeholder="Sample price (USD $)"
                value={form.samplePrice}
                onChange={(e) => setForm({ ...form, samplePrice: e.target.value })}
                className="h-10 px-3 rounded-sm bg-surface border border-outline text-body-sm w-44 tabular-nums focus:border-primary focus:outline-none focus:ring-0"
              />
            )}
          </div>

          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label htmlFor="sku-summary" className="font-label text-label-md text-on-surface">Commercial Summary *</label>
            <textarea
              id="sku-summary"
              rows={3}
              required
              value={form.shortSummary}
              onChange={(e) => setForm({ ...form, shortSummary: e.target.value })}
              placeholder="Describe industrial tolerancing, export compliance, and packaging..."
              className="w-full p-3.5 rounded-sm bg-surface border border-outline text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-0"
            />
          </div>
        </div>
      </section>

      <ProductMediaUploader
        images={images}
        specSheetUrl={specSheetUrl}
        onChangeImages={setImages}
        onChangeSpecSheet={setSpecSheetUrl}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PriceTiersEditor tiers={priceTiers} unitOfMeasure={form.unitOfMeasure} onChange={setPriceTiers} />
        <SpecificationsEditor specs={specs} onChange={setSpecs} />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => router.push('/dashboard/catalog/manage')}>
          Cancel
        </Button>
        <Button type="submit" isLoading={submitting}>
          Publish Studio SKU
        </Button>
      </div>
    </form>
  );
}
