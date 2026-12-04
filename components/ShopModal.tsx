"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useDragControls } from "motion/react";
import { ChevronDown, Package, Search, X } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { CLUB } from "@/lib/club";

type Sort = "default" | "price-asc" | "price-desc" | "name";

const SORTS: { value: Sort; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name, A to Z" },
];

const FIELD =
  "h-11 w-full appearance-none rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white focus:border-white/40 focus:outline-none";

const money = (n: number) => `${CLUB.currency}${n.toFixed(2)}`;

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${FIELD} pr-9`}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-white/60" />
    </label>
  );
}

export default function ShopModal({
  products,
  onClose,
}: {
  products: CatalogProduct[];
  onClose: () => void;
}) {
  const dragControls = useDragControls();
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("all");
  const [sort, setSort] = useState<Sort>("default");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand ?? "Other"));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      const b = p.brand ?? "Other";
      if (brand !== "all" && b !== brand) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || b.toLowerCase().includes(q);
    });

    if (sort === "price-asc")
      list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc")
      list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "name")
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [products, query, brand, sort]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Shop"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 32, stiffness: 320 }}
      drag="y"
      dragControls={dragControls}
      dragListener={false}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0, bottom: 0.3 }}
      onDragEnd={(_, info) => {
        if (info.offset.y > 160) onClose();
      }}
      className="fixed inset-0 z-50 mx-auto flex h-[100dvh] w-full max-w-md flex-col bg-[#0c0e12] pt-[env(safe-area-inset-top)]"
    >
      {/* Drag handle */}
      <div
        onPointerDown={(e) => dragControls.start(e)}
        className="flex shrink-0 cursor-grab touch-none justify-center pt-2 pb-1"
      >
        <div className="h-1 w-10 rounded-full bg-white/35" />
      </div>

      {/* Title and close */}
      <div className="flex shrink-0 items-center justify-between px-5 pt-2 pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-white/50">
            {CLUB.name}
          </p>
          <h2 className="mt-1 font-display text-base uppercase">Shop</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close shop"
          className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 transition hover:border-white/50"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Filters */}
      <div className="shrink-0 space-y-3 px-5 pb-4">
        <label className="relative block">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-white/50" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            className={`${FIELD} pl-11 placeholder:text-white/40`}
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <Select label="Brand" value={brand} onChange={setBrand}>
            <option value="all" className="bg-[#0c0e12]">
              All brands
            </option>
            {brands.map((b) => (
              <option key={b} value={b} className="bg-[#0c0e12]">
                {b}
              </option>
            ))}
          </Select>

          <Select
            label="Sort"
            value={sort}
            onChange={(v) => setSort(v as Sort)}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value} className="bg-[#0c0e12]">
                {s.label}
              </option>
            ))}
          </Select>
        </div>

        <p className="text-xs text-white/50">{visible.length} products</p>
      </div>

      {/* Grid */}
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        {visible.length === 0 ? (
          <p className="py-16 text-center text-sm text-white/50">
            No products match your search.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7">
            {visible.map((p) => {
              const hasSale =
                p.compare_at_price !== null && p.compare_at_price > p.price;

              return (
                <Link
                  key={p.id}
                  href={`/product/${p.id}`}
                  className="group block"
                >
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#eef0f4]">
                    {p.image_url ? (
                      <Image
                        src={p.image_url}
                        alt={p.name}
                        fill
                        sizes="(max-width: 448px) 45vw, 200px"
                        className="object-contain p-4 transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="grid size-full place-items-center text-ink/40">
                        <Package className="size-10" />
                      </span>
                    )}
                    {hasSale && (
                      <span className="absolute top-2 left-2 rounded-md bg-brand-blue px-2 py-0.5 text-[10px] font-semibold text-white">
                        SALE
                      </span>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 text-center text-sm leading-snug font-semibold">
                    {p.name}
                  </p>

                  <div className="mt-1.5 flex flex-col items-center">
                    {hasSale && (
                      <span className="text-xs text-white/40 line-through">
                        {money(p.compare_at_price!)}
                      </span>
                    )}
                    <span className="text-sm font-semibold">
                      {p.is_free ? "Free" : money(p.price)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
