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
    <div className="rounded-2xl border border-outline-variant bg-white shadow-2xs overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-outline-variant">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-outline absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or product title..."
              className="h-8 pl-8 pr-3 rounded-xl border border-outline-variant text-xs w-64"
            />
          </div>
          {(['ALL', 'ACTIVE', 'DISABLED'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer',
                activeFilter === tab ? 'bg-primary text-white' : 'bg-surface-container text-on-surface-variant',
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-container text-on-surface-variant uppercase text-[11px] font-semibold border-b border-outline-variant">
            <tr>
              <th className="py-3 px-4">SKU &amp; Product</th>
              <th className="py-3 px-4">Supplier Org</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Price / MOQ</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {isLoading ? (
              <tr><td colSpan={6} className="py-8 text-center text-outline">Loading catalog SKUs...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-outline">No matching SKUs found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-surface-container-low">
                  <td className="py-3 px-4">
                    <p className="font-bold text-on-surface">{p.title}</p>
                    <span className="text-[10px] text-outline">SKU: {p.sku}</span>
                  </td>
                  <td className="py-3 px-4 font-semibold">
                    {p.organization.tradeName || p.organization.legalName}
                    <span className="block text-[10px] text-on-surface-variant">{p.organization.kybStatus}</span>
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant">{p.category?.name || 'General'}</td>
                  <td className="py-3 px-4 font-bold text-primary">
                    ৳{Number(p.basePrice).toLocaleString()} / {p.unit}
                    <span className="block text-[10px] font-normal text-outline">MOQ: {p.moq}</span>
                  </td>
                  <td className="py-3 px-4 font-bold">
                    <span className={p.isActive ? 'text-emerald-700' : 'text-error'}>{p.isActive ? 'ACTIVE' : 'SUSPENDED'}</span>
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
