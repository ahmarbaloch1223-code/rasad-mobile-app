import { create } from 'zustand';

import type { CartItem, Product } from '@/types/models';

type CartState = {
  items: CartItem[];
  add: (product: Product, variantId?: string, quantity?: number) => void;
  setQuantity: (productId: string, variantId: string, quantity: number) => void;
  remove: (productId: string, variantId: string) => void;
  clear: () => void;
  itemCount: () => number;
  subtotal: () => number;
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  add: (product, variantId = 'single', quantity = 1) =>
    set((state) => {
      const existing = state.items.find(
        (item) => item.product.id === product.id && item.variantId === variantId,
      );
      if (existing)
        return {
          items: state.items.map((item) =>
            item.product.id === product.id && item.variantId === variantId
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          ),
        };
      return { items: [...state.items, { product, variantId, quantity }] };
    }),
  setQuantity: (productId, variantId, quantity) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.product.id === productId && item.variantId === variantId
          ? { ...item, quantity: Math.max(1, quantity) }
          : item,
      ),
    })),
  remove: (productId, variantId) =>
    set((state) => ({
      items: state.items.filter(
        (item) => !(item.product.id === productId && item.variantId === variantId),
      ),
    })),
  clear: () => set({ items: [] }),
  itemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
  subtotal: () =>
    get().items.reduce((sum, item) => {
      const variant = item.product.variants.find((entry) => entry.id === item.variantId);
      return sum + (variant?.price ?? item.product.price) * item.quantity;
    }, 0),
}));
