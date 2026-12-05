'use client';

import React, { useSyncExternalStore } from 'react';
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
      aria-label={`Open RFQ Basket (${visibleCount} items)`}
      className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline bg-surface-elevated text-on-surface hover:border-outline-strong transition-colors duration-state-change cursor-pointer"
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        shopping_bag
      </span>
      {visibleCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-coral text-on-coral tabular-nums font-label text-label-md"
        >
          {visibleCount}
        </span>
      )}
    </button>
  );
}
