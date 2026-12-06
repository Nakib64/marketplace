'use client';

import { useQuery } from '@tanstack/react-query';
import { productsApi } from '../api/productsApi';
import type { ProductSearchParams } from '../types/product.types';

export function useProducts(params: ProductSearchParams, enabled = true) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => productsApi.search(params),
    enabled,
  });
}

export function useProductDetail(slug: string, enabled = true) {
  return useQuery({
    queryKey: ['products', 'detail', slug],
    queryFn: () => productsApi.getBySlug(slug),
    enabled: Boolean(slug) && enabled,
  });
}

export function usePublicCategories(enabled = true) {
  return useQuery({
    queryKey: ['categories', 'public'],
    queryFn: () => productsApi.getCategories(),
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

export function useSupplierProducts(enabled = true) {
  return useQuery({
    queryKey: ['supplier-products'],
    queryFn: () => productsApi.listSupplierProducts(),
    enabled,
  });
}
