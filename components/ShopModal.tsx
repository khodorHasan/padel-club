"use client";

import { useEffect } from "react";
import Image from "next/image";
import { motion, useDragControls } from "motion/react";
import { Package, X } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { CLUB } from "@/lib/club";

const GLASS = "border border-white/15 bg-white/5";

export default function ShopModal({
  products,
  onClose,
}: {
  products: CatalogProduct[];
  onClose: () => void;
}) {
  const dragControls = useDragControls();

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

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col justify-end">
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-black/50"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Shop"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        drag="y"
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.4 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120) onClose();
        }}
        className="relative z-10 flex h-[70dvh] w-full flex-col rounded-t-3xl border-t border-white/10 bg-[#0c0e12]/95 pb-[max(env(safe-area-inset-bottom),1rem)] shadow-2xl backdrop-blur-xl"
      >
        <div
          onPointerDown={(e) => dragControls.start(e)}
          className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1"
        >
          <div className="h-1 w-10 rounded-full bg-white/35" />
        </div>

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
            aria-label="Close"
            className={`grid size-9 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-4">
          {products.length === 0 && (
            <p className="py-10 text-center text-sm text-white/50">
              No products yet.
            </p>
          )}

          {products.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-4 rounded-2xl p-3 ${GLASS}`}
            >
              {p.image_url ? (
                <Image
                  src={p.image_url}
                  alt={p.name}
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-white/10 text-white/70">
                  <Package className="size-6" />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.name}</p>
                {p.description && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-white/50">
                    {p.description}
                  </p>
                )}
              </div>

              <p className="shrink-0 text-base font-semibold">
                {p.is_free ? "Free" : `${CLUB.currency}${p.price}`}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
