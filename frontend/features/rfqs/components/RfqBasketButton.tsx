'use client';

import React, { useSyncExternalStore } from 'react';
import { ClipboardList } from 'lucide-react';
import { useRfqCartStore } from '@/stores/useRfqCartStore';

const emptySubscribe = () => () => {};

export function RfqBasketButton() {
  const count = useSyncExternalStore(
    emptySubscribe,
    () => useRfqCartStore.getState().items.length,
    () => 0,
  );
  const storeCount = useRfqCartStore((s) => s.items.length);
  const setOpen = useRfqCartStore((s) => s.setOpen);
  const visibleCount = count === 0 ? 0 : storeCount;

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Open RFQ Basket"
      className="relative inline-flex items-center gap-1.5 rounded-full border border-[#141413]/14 bg-white px-3.5 py-2 text-xs font-medium text-[#141413] hover:bg-[#F4F3EF] transition-colors cursor-pointer"
    >
      <ClipboardList className="w-3.5 h-3.5 text-[#8B6B43]" />
      <span className="hidden sm:inline">BOQ</span>
      {visibleCount > 0 && (
        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-[#141413] text-[#FAF9F6] text-[10px] font-semibold tabular-figures px-1">
          {visibleCount}
        </span>
      )}
    </button>
  );
}
