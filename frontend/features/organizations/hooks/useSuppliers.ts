'use client';

import { useQuery } from '@tanstack/react-query';
import { suppliersApi } from '../api/suppliersApi';

export function useSuppliers(params: {
  q?: string;
  city?: string;
  kybOnly?: boolean;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['suppliers', params],
    queryFn: () => suppliersApi.search(params),
  });
}

export function useSupplierStorefront(slug: string) {
  return useQuery({
    queryKey: ['suppliers', slug],
    queryFn: () => suppliersApi.getBySlug(slug),
    enabled: Boolean(slug),
  });
}
