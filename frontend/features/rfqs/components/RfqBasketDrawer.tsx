'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, ArrowUpRight, ShoppingBag } from 'lucide-react';
import { SlideOverDrawer } from '@/components/motion/SlideOverDrawer';
import { resolveMediaUrl } from '@/features/products/utils/tierPricing';
import { useRfqCartStore } from '@/stores/useRfqCartStore';

export function RfqBasketDrawer() {
  const { items, isOpen, setOpen, updateQty, removeItem, clearBasket } = useRfqCartStore();

  return (
    <SlideOverDrawer
      open={isOpen}
      onClose={() => setOpen(false)}
      title="RFQ Tender Basket"
      subtitle="Multi-Line BOQ Staging"
      footer={
        items.length > 0 ? (
          <div className="space-y-2.5">
            <Link
              href="/dashboard/rfqs/new?from=basket"
              onClick={() => setOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary py-3 px-6 font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change"
            >
              Convert Basket to BOQ RFQ ({items.length}) <ArrowUpRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={clearBasket}
              className="w-full text-center font-label text-label-md text-on-surface-muted hover:text-on-surface cursor-pointer py-1"
            >
              Clear Basket
            </button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-full bg-surface-secondary border border-outline flex items-center justify-center text-primary">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <p className="font-headline text-headline-sm text-on-surface">Your BOQ basket is empty</p>
          <p className="font-body text-body-sm text-on-surface-muted max-w-xs mx-auto">
            Add verified catalog SKUs to combine quantities into a single sealed tender.
          </p>
          <Link
            href="/dashboard/catalog"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-6 py-2.5 font-label text-label-lg hover:bg-primary-hover transition-colors duration-state-change"
          >
            Browse Catalog <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-3.5 rounded-sm bg-surface-secondary border border-outline p-3"
            >
              <div className="relative w-14 h-16 rounded-sm overflow-hidden bg-surface-elevated border border-outline shrink-0">
                <Image
                  src={resolveMediaUrl(item.imageUrl)}
                  alt={item.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-title text-title-md text-on-surface truncate">{item.title}</p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    aria-label={`Remove ${item.title}`}
                    className="text-coral-text hover:text-error p-1 cursor-pointer transition-colors shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted tabular-nums">
                  {item.sku} · MOQ {item.moq.toLocaleString()} {item.uom}
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={item.moq}
                    value={item.desiredQty}
                    onChange={(e) => updateQty(item.productId, Number(e.target.value))}
                    className="w-24 rounded-sm border border-outline-strong bg-surface-elevated px-2.5 py-1 font-label text-label-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                  />
                  <span className="font-body text-body-sm text-on-surface-muted">{item.uom}s</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SlideOverDrawer>
  );
}
