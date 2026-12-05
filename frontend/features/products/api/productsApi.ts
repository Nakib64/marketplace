import { apiClient } from '@/lib/api/apiClient';
import type {
  CatalogCategorySummary,
  CatalogProductItem,
  ProductSearchParams,
  ProductSearchResponse,
  UploadedProductImageResult,
  UpsertProductPayload,
} from '../types/product.types';

export const productsApi = {
  search: (params: ProductSearchParams = {}) =>
    apiClient.get<ProductSearchResponse>('/products', { params }).then((r) => r.data),

  getBySlug: (slug: string) =>
    apiClient
      .get<CatalogProductItem>(`/products/${encodeURIComponent(slug)}`)
      .then((r) => r.data),

  getCategories: () =>
    apiClient.get<CatalogCategorySummary[]>('/categories').then((r) => r.data),

  listSupplierProducts: () =>
    apiClient.get<CatalogProductItem[]>('/supplier/products').then((r) => r.data),

  createSupplierProduct: (payload: UpsertProductPayload) =>
    apiClient.post<CatalogProductItem>('/supplier/products', payload).then((r) => r.data),

  updateSupplierProduct: (id: string, payload: Partial<UpsertProductPayload>) =>
    apiClient.patch<CatalogProductItem>(`/supplier/products/${id}`, payload).then((r) => r.data),

  deleteSupplierProduct: (id: string) =>
    apiClient.delete<{ deleted: boolean; id: string }>(`/supplier/products/${id}`).then((r) => r.data),

  uploadProductImages: (files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    return apiClient
      .post<UploadedProductImageResult[]>('/upload/product-images', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },

  uploadSpecSheet: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient
      .post<{ url: string; filename: string }>('/upload/spec-sheet', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};
