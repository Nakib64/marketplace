'use client';

import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../api/productsApi';
import type { ProductSearchParams } from '../types/product.types';

export function useProducts(params: ProductSearchParams) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => productsApi.search(params),
  });
}

export function useProductDetail(slug: string) {
  return useQuery({
    queryKey: ['products', 'detail', slug],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function usePublicCategories() {
  return useQuery({
    queryKey: ['categories', 'public'],
    queryFn: () => productsApi.getCategories(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSupplierProducts(enabled = true) {
  return useQuery({
    queryKey: ['supplier-products'],
    queryFn: () => productsApi.listSupplierProducts(),
    enabled,
  });
}
