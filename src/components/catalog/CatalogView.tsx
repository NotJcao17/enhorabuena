"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Search, SlidersHorizontal, Tag } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { ProductCard, type CatalogProduct } from "./ProductCard";
import type { BetterwareCatalogItem, CustomCatalogItem } from "@/lib/data/public-catalog";

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

export function CatalogView({ betterwareProducts, customProducts }: {
  betterwareProducts: BetterwareCatalogItem[];
  customProducts: CustomCatalogItem[];
}) {
  const { section } = useTheme();
  const products = useMemo<CatalogProduct[]>(() => section === "betterware"
    ? betterwareProducts.map(({sku, productType, stock, ...p}) => ({
        ...p, id: sku, type: "betterware", category: productType, maxQuantity: stock,
      }))
    : customProducts.map(({category, stock, ...p}) => ({
        ...p, type: "tienda", category: category || "Sin categoría", maxQuantity: stock,
      })), [betterwareProducts, customProducts, section]);

  return <Collection key={section} products={products} betterware={section === "betterware"} />;
}

function Collection({products, betterware}: {products: CatalogProduct[]; betterware: boolean}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const [offers, setOffers] = useState(false);
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const categories = useMemo(() => Array.from(new Set(products.map(p => p.category).filter(Boolean)))
    .sort((a,b) => a.localeCompare(b, "es")), [products]);
  const search = normalize(query);
  const invalid = !!max && Number(min) > Number(max);
  const filtered = products.filter(p =>
    (!category || p.category === category) &&
    (!offers || (p.originalPrice != null && p.originalPrice > p.price)) &&
    (!search || normalize(p.title).includes(search) || (betterware && normalize(p.id).includes(search))) &&
    p.price >= Number(min) && (!max || p.price <= Number(max))
  );
  if (sort === "asc") filtered.sort((a,b) => a.price - b.price);
  if (sort === "desc") filtered.sort((a,b) => b.price - a.price);
  if (sort === "name") filtered.sort((a,b) => a.title.localeCompare(b.title, "es"));

  function reset() {
    setCategory(""); setQuery(""); setOffers(false); setMin(""); setMax("");
  }

  const chip = "flex shrink-0 items-center gap-2 rounded-full px-4 h-10 cursor-pointer bg-slate-100 text-sm font-bold hover:bg-slate-200 aria-pressed:bg-primary aria-pressed:text-white";
  const placeholder = betterware ? "Nombre o SKU" : "Buscar en tienda";

  return (
    <section className="text-[#12375e]">
      <div className="flex flex-wrap items-center gap-3 md:gap-5">
        <h1 className="sr-only mr-auto text-4xl font-black tracking-tight md:not-sr-only md:text-4xl md:font-black">Catálogo</h1>
        <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 focus-within:ring-2 focus-within:ring-primary md:ml-auto md:max-w-xl">
          <Search size={20} className="shrink-0" />
          <input type="search" className="min-w-0 flex-1 outline-none placeholder:text-slate-600" aria-label={placeholder}
            placeholder={placeholder} value={query} onChange={e => setQuery(e.target.value)} />
        </label>
        <button aria-label="Filtros de precio" aria-expanded={open} onClick={() => setOpen(!open)}
          className="flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-slate-300 px-3 font-bold aria-expanded:bg-surface-tint">
          <SlidersHorizontal size={18} /><span className="hidden sm:inline">Filtros</span>{(min || max) && " (1)"}
        </button>
      </div>
      {open && <div className="mt-3 flex flex-wrap items-center justify-end gap-3 rounded-xl bg-surface-tint p-3">
        <label>Desde $ <input type="number" min="0" value={min} onChange={e => setMin(e.target.value)} className="w-24 rounded border bg-white p-2" /></label>
        <label>Hasta $ <input type="number" min="0" value={max} onChange={e => setMax(e.target.value)} className="w-24 rounded border bg-white p-2" /></label>
      </div>}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-3 md:mt-6 md:flex-wrap" aria-label="Categorías">
        <button className={chip} aria-pressed={!category && !offers} onClick={() => {setCategory(""); setOffers(false);}}>Todo</button>
        {betterware && products.some(p => p.originalPrice && p.originalPrice > p.price) &&
          <button className={chip} aria-pressed={offers} onClick={() => setOffers(!offers)}><Tag size={16} />Ofertas</button>}
        {categories.map(c => <button key={c} className={chip} aria-pressed={category === c}
          onClick={() => setCategory(category === c ? "" : c)}><span className="first-letter:uppercase">{c}</span></button>)}
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 border-t border-slate-200 pt-1 text-sm">
        <span role="status">{filtered.length} {filtered.length === 1 ? "producto" : "productos"}</span>
        {(query || category || min || max || offers) && <button onClick={reset} className="mr-auto min-h-10 cursor-pointer underline">Limpiar filtros</button>}
        <label className="flex items-center gap-1 font-bold">
          <ArrowUpDown size={16} />
          <select aria-label="Ordenar por" value={sort} onChange={e => setSort(e.target.value)} className="h-11 cursor-pointer">
            <option value="">Ordenar por</option>
            <option value="asc">Menor precio</option>
            <option value="desc">Mayor precio</option>
            <option value="name">Nombre A–Z</option>
          </select>
        </label>
      </div>
      {filtered.length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {filtered.map((p,i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
        </div>
      ) : (
        <p className="py-16 text-center text-lg">{invalid ? "El precio mínimo supera al máximo." : products.length ? "No encontramos productos. Prueba con otra búsqueda o limpia los filtros." : "Por ahora no hay productos disponibles en esta sección."}</p>
      )}
    </section>
  );
}
