'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/useAuthStore';
import { quotesApi, rfqsApi } from '../api/rfqsApi';
import type { RfqSearchParams } from '../types/rfq.types';

export function usePublicRfqs(params: RfqSearchParams) {
  return useQuery({
    queryKey: ['rfqs', 'public', params],
    queryFn: () => rfqsApi.searchPublic(params),
  });
}

export function useRfqDetail(slugOrId: string) {
  const activeOrgId = useAuthStore((s) => s.activeOrgId);
  return useQuery({
    queryKey: ['rfqs', 'detail', slugOrId, activeOrgId],
    queryFn: () => rfqsApi.getDetail(slugOrId, activeOrgId),
    enabled: Boolean(slugOrId),
  });
}

export function useBuyerRfqs(enabled = true) {
  return useQuery({
    queryKey: ['buyer-rfqs'],
    queryFn: () => rfqsApi.listBuyerRfqs(),
    enabled,
  });
}

export function useQuoteComparisonMatrix(rfqId: string, enabled = true) {
  return useQuery({
    queryKey: ['rfqs', 'matrix', rfqId],
    queryFn: () => quotesApi.getMatrix(rfqId),
    enabled: Boolean(rfqId) && enabled,
  });
}
