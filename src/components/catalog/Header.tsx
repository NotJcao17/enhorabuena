"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useTheme } from "./ThemeProvider";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function Header() {
  const home = usePathname() === "/";
  const { section, setSection } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const count = useCartStore(s => s.items.reduce((n, i) => n + i.quantity, 0));

  return (
    <header className="sticky top-0 z-50 bg-[#12375e] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4">
        <Link href="/" className="flex h-16 items-center gap-2 md:h-20">
          <Image src="/logo128.jpeg" alt="" width={56} height={56} className="size-12 md:size-14 [clip-path:circle(35%)] -mx-2" />
          <span className="font-[family-name:var(--font-playfair)] text-2xl font-bold tracking-tight md:text-3xl">Enhorabuena</span>
        </Link>
        {home && (
          <nav aria-label="Secciones" className="order-last flex w-full md:order-none md:w-auto md:gap-6">
            {(["betterware", "tienda"] as const).map(key => (
              <button key={key} aria-pressed={key === section}
                onClick={() => { setSection(key); window.scrollTo(0, 0); }}
                className="h-12 flex-1 cursor-pointer border-b-[3px] border-transparent px-2 font-bold whitespace-nowrap text-blue-100 hover:text-white aria-pressed:border-[#50e2ab] aria-pressed:text-white md:h-20 md:text-lg">
                {key === "betterware" ? "Betterware" : "Tienda personal"}
              </button>
            ))}
          </nav>
        )}
        <Link href="/carrito" aria-label={`Carrito, ${mounted ? count : 0} productos`} className="flex min-h-11 items-center gap-2 font-bold">
          <ShoppingBag size={22} /><span className="hidden sm:inline">Carrito</span>
          <span className="rounded-full bg-[#b5f5d9] px-2 text-sm leading-6 text-[#12375e]">{mounted ? count : 0}</span>
        </Link>
      </div>
    </header>
  );
}
