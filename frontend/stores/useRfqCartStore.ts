import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface RfqBasketItem {
  productId: string;
  slug: string;
  sku: string;
  title: string;
  imageUrl: string;
  uom: string;
  moq: number;
  desiredQty: number;
  targetUnitPrice?: number;
}

interface RfqCartState {
  items: RfqBasketItem[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (item: RfqBasketItem) => void;
  updateQty: (productId: string, desiredQty: number) => void;
  removeItem: (productId: string) => void;
  clearBasket: () => void;
}

export const useRfqCartStore = create<RfqCartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,

      setOpen: (isOpen) => set({ isOpen }),

      addItem: (incoming) =>
        set((state) => {
          const idx = state.items.findIndex((i) => i.productId === incoming.productId);
          if (idx >= 0) {
            const updated = [...state.items];
            updated[idx] = {
              ...updated[idx],
              desiredQty: Math.max(updated[idx].moq, incoming.desiredQty),
            };
            return { items: updated, isOpen: true };
          }
          return {
            items: [
              ...state.items,
              { ...incoming, desiredQty: Math.max(incoming.moq, incoming.desiredQty) },
            ],
            isOpen: true,
          };
        }),

      updateQty: (productId, desiredQty) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, desiredQty: Math.max(item.moq, desiredQty || item.moq) }
              : item
          ),
        })),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      clearBasket: () => set({ items: [] }),
    }),
    {
      name: 'marketplace-rfq-basket',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
