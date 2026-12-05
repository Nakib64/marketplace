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
    >
      <div className="flex flex-col justify-between min-h-full space-y-6">
        {items.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <ShoppingBag className="w-8 h-8 text-[#8B6B43] mx-auto opacity-80" />
            <p className="font-serif text-2xl text-[#141413]">Your BOQ basket is empty</p>
            <p className="text-xs text-[#63615B] max-w-xs mx-auto">
              Add verified catalog SKUs to combine quantities into a single sealed tender.
            </p>
            <Link
              href="/products"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] text-[#FAF9F6] px-5 py-2.5 text-xs font-medium"
            >
              Browse Catalog <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3.5 rounded-2xl bg-white border border-[#141413]/10 p-3"
              >
                <div className="relative w-14 h-16 rounded-xl overflow-hidden bg-[#F4F3EF] shrink-0">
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
                    <p className="font-serif text-base font-medium text-[#141413] truncate">
                      {item.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.title}`}
                      className="text-[#A63428] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#63615B]">
                    {item.sku} · MOQ {item.moq.toLocaleString()} {item.uom}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={item.moq}
                      value={item.desiredQty}
                      onChange={(e) => updateQty(item.productId, Number(e.target.value))}
                      className="w-24 rounded-lg border border-[#141413]/15 px-2.5 py-1 text-xs tabular-figures"
                    />
                    <span className="text-[11px] text-[#63615B]">{item.uom}s</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {items.length > 0 && (
          <div className="border-t border-[#141413]/10 pt-4 space-y-3">
            <Link
              href="/buyer/rfqs/new?from=basket"
              onClick={() => setOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#141413] text-[#FAF9F6] py-3 px-5 text-xs font-medium hover:bg-[#262523]"
            >
              Convert Basket to BOQ RFQ ({items.length}) <ArrowUpRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={clearBasket}
              className="w-full text-center text-xs text-[#63615B] hover:text-[#141413] cursor-pointer"
            >
              Clear Basket
            </button>
          </div>
        )}
      </div>
    </SlideOverDrawer>
  );
}
