'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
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
    title: '', sku: '', categoryId: '', materialOrSpec: '', shortSummary: '',
    unitOfMeasure: 'piece', moq: 500, leadTimeDays: 10, incoterms: 'EXW' as Incoterms,
    sampleAvailable: false, samplePrice: '',
  });
  const [images, setImages] = useState<Array<Omit<ProductImageItem, 'id'>>>([]);
  const [specSheetUrl, setSpecSheetUrl] = useState<string | undefined>();
  const [priceTiers, setPriceTiers] = useState<Array<Omit<PriceTierItem, 'id'>>>([
    { minQty: 500, maxQty: 1999, unitPrice: 48 },
    { minQty: 2000, maxQty: null, unitPrice: 42 },
  ]);
  const [specs, setSpecs] = useState<SpecPair[]>([{ key: 'Quality Standard', value: 'ISO 9001' }]);
  const [submitting, setSubmitting] = useState(false);

  if (!activeOrgId) return <CreateOrganizationPrompt />;
  const selectedCategoryId = form.categoryId || categories[0]?.id || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryId) return toast.error('Select a category first.');
    if (!images.length) return toast.error('Upload at least one 4:5 studio photograph.');
    const specRecord = Object.fromEntries(specs.filter((s) => s.key.trim() && s.value.trim()).map((s) => [s.key.trim(), s.value.trim()]));
    try {
      setSubmitting(true);
      await productsApi.createSupplierProduct({
        ...form, categoryId: selectedCategoryId, moq: Number(form.moq), leadTimeDays: Number(form.leadTimeDays),
        samplePrice: form.sampleAvailable && form.samplePrice ? Number(form.samplePrice) : undefined,
        specSheetUrl, specifications: specRecord, images, priceTiers,
      });
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['supplier-products'] }), queryClient.invalidateQueries({ queryKey: ['products'] })]);
      toast.success('Studio SKU published to the marketplace catalog.');
      router.push('/supplier/products');
    } catch {
      toast.error('Could not save product SKU. Check price tiers, unique SKU code, and organization role.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6 pb-16">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Studio Catalog Onboarding</p>
        <h1 className="font-serif text-3xl font-medium text-[#141413]">Publish Factory-Direct SKU</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-2xl bg-white border border-[#141413]/10 p-6">
        <Input label="Product Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Double-Wall Kraft Shipping Cartons" />
        <Input label="SKU Code" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="PKG-KRF-500" />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Category</label>
          <select value={selectedCategoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm">
            {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
        </div>
        <Input label="Material / Key Spec Line" required value={form.materialOrSpec} onChange={(e) => setForm({ ...form, materialOrSpec: e.target.value })} placeholder="5-Ply BC Flute · 180 GSM Kraft" />
        <Input label="Unit of Measure" required value={form.unitOfMeasure} onChange={(e) => setForm({ ...form, unitOfMeasure: e.target.value })} placeholder="piece / kg / yard / set" />
        <Input label="Minimum Order Quantity (MOQ)" type="number" min={1} required value={form.moq} onChange={(e) => setForm({ ...form, moq: Number(e.target.value) || 1 })} />
        <Input label="Dispatch Lead Time (Days)" type="number" min={1} required value={form.leadTimeDays} onChange={(e) => setForm({ ...form, leadTimeDays: Number(e.target.value) || 1 })} />
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Incoterms</label>
          <select value={form.incoterms} onChange={(e) => setForm({ ...form, incoterms: e.target.value as Incoterms })} className="w-full rounded-xl border border-[#141413]/14 bg-white px-3.5 py-2.5 text-sm">
            {(['EXW', 'FOB', 'CIF', 'DDP'] as const).map((term) => <option key={term} value={term}>{term}</option>)}
          </select>
        </div>
        <div className="md:col-span-2 flex flex-wrap items-center gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#141413] cursor-pointer">
            <input type="checkbox" checked={form.sampleAvailable} onChange={(e) => setForm({ ...form, sampleAvailable: e.target.checked })} className="rounded accent-[#141413]" />
            Allow Single-Unit Paid Sample Orders
          </label>
          {form.sampleAvailable && <input type="number" min={1} placeholder="Sample price (BDT)" value={form.samplePrice} onChange={(e) => setForm({ ...form, samplePrice: e.target.value })} className="rounded-xl border border-[#141413]/14 px-3 py-1.5 text-xs w-44" />}
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <label className="block text-xs font-medium text-[#141413]">Commercial Summary</label>
          <textarea rows={3} required value={form.shortSummary} onChange={(e) => setForm({ ...form, shortSummary: e.target.value })} placeholder="Describe industrial tolerancing, export compliance, and packaging..." className="w-full rounded-xl border border-[#141413]/14 px-3.5 py-2.5 text-sm" />
        </div>
      </div>

      <ProductMediaUploader images={images} specSheetUrl={specSheetUrl} onChangeImages={setImages} onChangeSpecSheet={setSpecSheetUrl} />
      <PriceTiersEditor tiers={priceTiers} unitOfMeasure={form.unitOfMeasure} onChange={setPriceTiers} />
      <SpecificationsEditor specs={specs} onChange={setSpecs} />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.push('/supplier/products')}>Cancel</Button>
        <Button type="submit" isLoading={submitting}>Publish Studio SKU</Button>
      </div>
    </form>
  );
}
