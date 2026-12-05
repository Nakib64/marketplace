'use client';

import { useQuery } from '@tanstack/react-query';
import { ordersApi } from '../api/ordersApi';

export function useOrdersList(enabled = true) {
  return useQuery({
    queryKey: ['orders', 'list'],
    queryFn: () => ordersApi.listOrders(),
    enabled,
  });
}

export function usePendingApprovals(enabled = true) {
  return useQuery({
    queryKey: ['orders', 'approvals'],
    queryFn: () => ordersApi.listApprovals(),
    enabled,
  });
}

export function useOrderDetail(id: string) {
  return useQuery({
    queryKey: ['orders', 'detail', id],
    queryFn: () => ordersApi.getDetail(id),
    enabled: Boolean(id),
  });
}

export function useOrganizationWallet(enabled = true) {
  return useQuery({
    queryKey: ['wallet', 'organization'],
    queryFn: () => ordersApi.getOrgWallet(),
    enabled,
  });
}
