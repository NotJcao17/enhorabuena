"use client";

import { Minus, Plus, ShoppingCart } from "lucide-react";
import { sameProduct, useCartStore, type CartItem } from "@/store/cartStore";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function AddToCartButton({ item, compact = false }: {
  item: Omit<CartItem, "quantity">;
  compact?: boolean;
}) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const current = useCartStore(s => s.items.find(i => sameProduct(i, item)));
  const quantity = mounted && current ? current.quantity : 0;
  const { addItem, updateQuantity, removeItem } = useCartStore.getState();
  const add = () => addItem({ ...item, quantity: 1 });
  const label = `Agregar ${item.title} al carrito`;

  if (!quantity) return (
    <button onClick={add} aria-label={label} title={label}
      className={`flex shrink-0 cursor-pointer items-center justify-center gap-2 bg-primary font-bold text-white hover:bg-primary-hover ${compact ? "size-11 rounded-full" : "h-12 w-full rounded-xl"}`}>
      {compact ? <Plus /> : <><ShoppingCart size={20} /> Agregar al carrito</>}
    </button>
  );

  return (
    <div className="flex h-11 items-center justify-between rounded-full bg-surface-tint font-bold text-primary">
      <button className="grid size-11 cursor-pointer place-items-center" aria-label={`Quitar una unidad de ${item.title}`}
        onClick={() => quantity === 1 ? removeItem(item) : updateQuantity(item, quantity - 1)}>
        <Minus size={18} />
      </button>
      <span aria-live="polite">{quantity}{!compact && " en carrito"}</span>
      <button className="grid size-11 cursor-pointer place-items-center disabled:opacity-40" disabled={quantity >= item.maxQuantity}
        aria-label={label} onClick={add}>
        <Plus size={18} />
      </button>
    </div>
  );
}
