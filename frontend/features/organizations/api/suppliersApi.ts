import { apiClient } from '@/lib/api/apiClient';
import type { PublicSupplierItem } from '../types/organization.types';

export interface SuppliersListResponse {
  items: PublicSupplierItem[];
  cities?: string[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const suppliersApi = {
  search: (params: { q?: string; city?: string; kybOnly?: boolean; page?: number; limit?: number }) =>
    apiClient.get<SuppliersListResponse>('/suppliers', { params }).then((r) => r.data),

  getBySlug: (slug: string) =>
    apiClient.get<PublicSupplierItem>(`/suppliers/${encodeURIComponent(slug)}`).then((r) => r.data),
};
