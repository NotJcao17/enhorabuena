import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItemType = "betterware" | "tienda";

export interface CartItem {
  id: string; // sku para BW, id.toString() para TP
  type: CartItemType;
  title: string;
  price: number;
  originalPrice?: number | null;
  image: string;
  quantity: number;
  maxQuantity: number;
}

type CartKey = Pick<CartItem, "type" | "id">;

export function sameProduct(a: CartKey, b: CartKey) {
  return a.id === b.id && a.type === b.type;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (item: CartKey) => void;
  updateQuantity: (item: CartKey, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existingItem = state.items.find((i) => sameProduct(i, item));
          if (existingItem) {
            const newQuantity = Math.min(
              existingItem.quantity + item.quantity,
              item.maxQuantity
            );
            return {
              items: state.items.map((i) =>
                sameProduct(i, item) ? { ...item, quantity: newQuantity } : i
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (item) =>
        set((state) => ({
          items: state.items.filter((i) => !sameProduct(i, item)),
        })),
      updateQuantity: (item, quantity) =>
        set((state) => ({
          items: state.items.map((i) => (sameProduct(i, item) ? { ...i, quantity } : i)),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "enhorabuena-cart",
    }
  )
);
