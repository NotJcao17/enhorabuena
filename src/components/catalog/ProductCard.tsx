import Image from "next/image";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { AddToCartButton } from "./AddToCartButton";
import type { CartItem } from "@/store/cartStore";

export type CatalogProduct = Omit<CartItem, "quantity"> & { category: string };

export function ProductCard({ product, priority }: {product: CatalogProduct; priority: boolean}) {
  const {category, ...item} = product;
  const {id, type, image, title, price, originalPrice, maxQuantity} = item;
  const betterware = type === "betterware";
  const offer = originalPrice && originalPrice > price ? originalPrice : null;

  return (
    <article className="flex min-w-0 flex-col text-[#12375e]">
      <Link href={`/producto/${betterware ? "bw" : "tp"}/${encodeURIComponent(id)}`} className="group flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
          <Image src={image} alt="" fill sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1280px) 25vw, 296px"
            loading={priority ? "eager" : "lazy"}
            className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105" />
          {offer && <span className="absolute top-2 left-2 rounded-md bg-[#a63327] px-2 py-1 text-xs font-bold text-white">
            −{Math.round(100 * (1 - price / offer))}%
          </span>}
        </div>
        <p className="mt-3 flex flex-wrap justify-between gap-x-1 text-xs text-slate-600 sm:text-sm">
          <span className="truncate first-letter:uppercase">{betterware ? `SKU ${id}` : category}</span>
          <span>{maxQuantity === 1 ? "Última pieza" : `${maxQuantity} disp.`}</span>
        </p>
        <h2 className="mt-1 line-clamp-2 font-bold leading-tight wrap-anywhere group-hover:underline sm:text-lg">{title}</h2>
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
        <div className="flex flex-col items-baseline gap-x-2 min-[430px]:flex-row min-[430px]:flex-wrap">
          <strong className="text-lg font-black sm:text-xl">{formatCurrency(price)}</strong>
          {offer && <del className="text-sm text-slate-600">{formatCurrency(offer)}</del>}
        </div>
        <AddToCartButton item={item} compact />
      </div>
    </article>
  );
}
