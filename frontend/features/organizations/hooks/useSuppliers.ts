'use client';

import { useQuery } from '@tanstack/react-query';
import { suppliersApi } from '../api/suppliersApi';

export function useSuppliers(
  params: {
    q?: string;
    city?: string;
    kybOnly?: boolean;
    page?: number;
    limit?: number;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: ['suppliers', params],
    queryFn: () => suppliersApi.search(params),
    enabled,
  });
}

export function useSupplierStorefront(slug: string, enabled = true) {
  return useQuery({
    queryKey: ['suppliers', slug],
    queryFn: () => suppliersApi.getBySlug(slug),
    enabled: Boolean(slug) && enabled,
  });
}
