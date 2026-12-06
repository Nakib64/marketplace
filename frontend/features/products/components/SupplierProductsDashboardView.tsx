'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CreateOrganizationPrompt } from '@/features/organizations/components/CreateOrganizationPrompt';
import { cn } from '@/lib/utils';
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
    return (
      <div className="max-w-4xl mx-auto py-8">
        <CreateOrganizationPrompt />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-outline">
        <div className="flex flex-col gap-2">
          <p className="font-label text-label-sm uppercase text-coral-text">SUPPLIER FACTORY SHOWROOM</p>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Studio Product Catalog
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Manage active factory-direct SKUs, bulk MOQ price brackets, and showroom visibility.
          </p>
        </div>
        <Link
          href="/dashboard/catalog/new"
          className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change shrink-0 w-fit"
        >
          + Publish Studio SKU
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="h-80 rounded-md bg-surface-secondary border border-outline animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-md bg-surface-elevated border border-outline p-12 text-center flex flex-col items-center gap-4">
          <h2 className="font-headline text-headline-sm text-on-surface">No Studio SKUs Published Yet</h2>
          <p className="font-body text-body-md text-on-surface-muted max-w-md">
            Upload 4:5 photographs, bulk MOQ price brackets, and technical specifications to appear in the buyer catalog.
          </p>
          <Link
            href="/dashboard/catalog/new"
            className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-hover"
          >
            Publish First SKU
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <article
              key={product.id}
              className="rounded-md bg-surface-elevated border border-outline overflow-hidden flex flex-col hover:border-outline-strong transition-colors duration-state-change"
            >
              <div className="relative w-full h-48 bg-surface-secondary border-b border-outline">
                <Image
                  src={resolveMediaUrl(product.images[0]?.thumbnailUrl || product.images[0]?.url)}
                  alt={product.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md px-2 py-0.5 rounded-sm bg-surface-secondary border border-outline text-on-surface tabular-nums">
                      {product.sku}
                    </span>
                    <span
                      className={cn(
                        'font-label text-label-md px-2.5 py-0.5 rounded-full',
                        product.isActive ? 'bg-jade-tint text-jade-text' : 'bg-surface-secondary text-on-surface-muted'
                      )}
                    >
                      {product.isActive ? 'Active' : 'Archived'}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface line-clamp-2">{product.title}</h2>
                  <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                    MOQ {product.moq.toLocaleString()} {product.unitOfMeasure}s · From $
                    {product.startingPrice.toLocaleString()} · {product.incoterms}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-outline">
                  <Link
                    href={`/dashboard/catalog/${product.slug}`}
                    className="font-label text-label-md text-primary hover:underline inline-flex items-center gap-1"
                  >
                    View SKU
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">open_in_new</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(product.id)}
                    aria-label={`Archive ${product.title}`}
                    className="p-1.5 rounded-sm text-on-surface-muted hover:text-coral-text hover:bg-coral-tint transition-colors duration-state-change cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
