'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PlusCircle, ExternalLink, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/Badge';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { useAuthStore } from '@/stores/useAuthStore';
import { productsApi } from '../api/productsApi';
import { useSupplierProducts } from '../hooks/useProducts';
import { resolveMediaUrl } from '../utils/tierPricing';

export function SupplierProductsDashboardView() {
  const queryClient = useQueryClient();
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  const { data: products = [], isLoading } = useSupplierProducts(Boolean(activeOrgId));

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.deleteSupplierProduct(id),
    onSuccess: () => {
      toast.success('Product archived from storefront catalog.');
      queryClient.invalidateQueries({ queryKey: ['supplier-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: () => toast.error('Unable to archive product.'),
  });

  if (!activeOrgId) {
    return <div className="max-w-4xl mx-auto py-8"><CreateOrganizationPrompt /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 py-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#141413]/8 pb-6">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8B6B43]">Supplier Storefront Inventory</p>
          <h1 className="font-serif text-3xl font-medium text-[#141413]">Studio Product Catalog</h1>
        </div>
        <Link href="/supplier/products/new" className="w-fit inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-5 py-2.5 text-xs font-medium hover:bg-[#262523] transition-colors">
          <PlusCircle className="w-4 h-4" /> Add Studio SKU
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((idx) => <div key={idx} className="h-24 rounded-2xl bg-[#F4F3EF] animate-pulse" />)}</div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#141413]/10 p-12 text-center space-y-4">
          <h2 className="font-serif text-2xl text-[#141413]">No Studio SKUs Published Yet</h2>
          <p className="text-xs text-[#63615B] max-w-md mx-auto">Upload 4:5 photographs, bulk MOQ price brackets, and technical specifications to appear in the buyer catalog.</p>
          <Link href="/supplier/products/new" className="inline-flex items-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] px-6 py-2.5 text-xs font-medium">
            Publish First SKU
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div key={product.id} className="rounded-2xl bg-white border border-[#141413]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-[#F4F3EF] shrink-0 border border-[#141413]/8">
                  <Image src={resolveMediaUrl(product.images[0]?.thumbnailUrl || product.images[0]?.url)} alt={product.title} fill sizes="64px" className="object-cover" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{product.sku}</Badge>
                    <Badge variant={product.isActive ? 'success' : 'warning'} withDot>{product.isActive ? 'Active' : 'Archived'}</Badge>
                  </div>
                  <p className="font-serif text-lg font-medium text-[#141413]">{product.title}</p>
                  <p className="text-xs text-[#63615B] tabular-figures">
                    MOQ {product.moq.toLocaleString()} {product.unitOfMeasure}s · From ৳{product.startingPrice.toLocaleString()} · {product.incoterms}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-center">
                <Link href={`/products/${product.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/15 px-3.5 py-2 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF]">
                  View <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button type="button" onClick={() => deleteMutation.mutate(product.id)} className="p-2 rounded-full border border-[#141413]/12 text-[#A63428] hover:bg-[#FBECEA] cursor-pointer" aria-label={`Archive ${product.title}`}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
