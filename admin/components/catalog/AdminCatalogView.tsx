'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminCatalogModApi } from '@/lib/api/adminApi';
import { RefreshCw, Search } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function AdminCatalogView() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'DISABLED'>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);

  const activeOnly = activeFilter === 'ACTIVE' ? true : activeFilter === 'DISABLED' ? false : undefined;
  const { data: products = [], isLoading, refetch } = useQuery({
    queryKey: ['admin-catalog-products', search, activeFilter],
    queryFn: () => adminCatalogModApi.listProducts({ q: search || undefined, activeOnly }),
  });

  const handleToggle = async (id: string, nextActive: boolean) => {
    setBusyId(id);
    try {
      await adminCatalogModApi.toggleProduct(id, nextActive, nextActive ? 'Restored by admin' : 'Suspended by catalog moderation');
      toast.success(nextActive ? 'SKU activated' : 'SKU suspended');
      refetch();
    } catch {
      toast.error('Failed to update SKU status');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="rounded-md border border-outline bg-surface-elevated overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-outline">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or product title..."
              className="h-9 pl-8 pr-3 rounded-sm bg-surface border border-outline text-body-sm text-on-surface w-64 focus:border-primary focus:outline-none"
            />
          </div>
          {(['ALL', 'ACTIVE', 'DISABLED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={cn(
                'px-3.5 py-1.5 rounded-full font-label text-label-md cursor-pointer transition-colors',
                activeFilter === tab
                  ? 'bg-dark-surface text-on-dark-surface'
                  : 'bg-surface-secondary text-on-surface-muted hover:text-on-surface border border-outline',
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <button onClick={() => refetch()} className="flex items-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-primary cursor-pointer">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-secondary text-on-surface-muted border-b border-outline">
            <tr>
              <th className="p-4"><span className="font-label text-label-sm uppercase">SKU &amp; Product</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Manufacturer</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Category</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">MOQ / Base Price</span></th>
              <th className="p-4"><span className="font-label text-label-sm uppercase">Status</span></th>
              <th className="p-4 text-right"><span className="font-label text-label-sm uppercase">Moderation</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline tabular-figures">
            {isLoading ? (
              <tr><td colSpan={6} className="py-8 text-center font-body text-body-sm text-on-surface-muted">Loading catalog SKUs...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center font-body text-body-sm text-on-surface-muted">No matching SKUs found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-surface-secondary/50">
                  <td className="p-4">
                    <p className="font-title text-title-md text-on-surface">{p.title}</p>
                    <span className="font-body text-body-sm text-on-surface-muted">SKU: {p.sku}</span>
                  </td>
                  <td className="p-4 font-title text-title-md text-on-surface">
                    {p.organization.tradeName || p.organization.legalName}
                    <span className="block font-body text-body-sm text-on-surface-muted">{p.organization.kybStatus}</span>
                  </td>
                  <td className="p-4 font-body text-body-sm text-on-surface-muted">{p.category?.name || 'General'}</td>
                  <td className="p-4 font-title text-title-md text-primary">
                    ${Number(p.basePrice).toLocaleString()} / {p.unit}
                    <span className="block font-body text-body-sm text-on-surface-muted">MOQ: {p.moq}</span>
                  </td>
                  <td className="p-4 font-label text-label-md">
                    <span className={cn('px-2.5 py-0.5 rounded-full', p.isActive ? 'bg-jade-tint text-jade-text' : 'bg-coral-tint text-coral-text')}>
                      {p.isActive ? 'ACTIVE' : 'SUSPENDED'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      disabled={busyId === p.id}
                      onClick={() => handleToggle(p.id, !p.isActive)}
                      className={cn(
                        'px-3 py-1 rounded-lg text-xs font-bold cursor-pointer',
                        p.isActive ? 'bg-error-container text-error border border-error/20' : 'bg-primary text-white',
                      )}
                    >
                      {p.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
