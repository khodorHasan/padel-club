"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, UserRound } from "lucide-react";
import BookingModal, { type HubTab } from "@/components/BookingModal";
import BottomNav, { type NavKey } from "@/components/BottomNav";
import ShopModal from "@/components/ShopModal";
import type { Catalog } from "@/lib/catalog";

const HERO_SRC = "/court-1.webp";
const GLASS = "border border-white/20 bg-black/40 backdrop-blur-md";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

export default function Welcome({ catalog }: { catalog: Catalog }) {
  const [openTab, setOpenTab] = useState<HubTab | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const open = params.get("open");
    if (open === "coach") setOpenTab("coach");
    if (open === "shop") setShopOpen(true);
    if (open) window.history.replaceState(null, "", "/");
  }, []);
  const active: NavKey = shopOpen
    ? "shop"
    : openTab === "coach"
      ? "private"
      : "home";

  const goHome = () => {
    setOpenTab(null);
    setShopOpen(false);
  };
  const goPrivate = () => {
    setShopOpen(false);
    setOpenTab("coach");
  };
  const goShop = () => {
    setOpenTab(null);
    setShopOpen(true);
  };

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-ink">
      <Image
        src={HERO_SRC}
        alt=""
        fill
        priority
        sizes="(max-width: 448px) 100vw, 448px"
        className="object-cover object-center"
      />
      {/* Light darkening for contrast; the top stays clear and the bottom gets darker */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/25 via-black/20 to-black/65" />

      <div className="relative z-10 flex min-h-dvh flex-col px-6 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)]">
        <header className="flex justify-end">
          <Link
            href="/account"
            aria-label="Account"
            className={`grid size-10 place-items-center rounded-full transition hover:border-white/60 ${GLASS}`}
          >
            <UserRound className="size-4" />
          </Link>
        </header>

        {/* Raised from the centre, but not at the very top */}
        <div className="mt-[1vh] flex flex-col items-center text-center">
          <motion.h1
            {...fadeUp(0.1)}
            className="font-display uppercase text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)]"
          >
            <span className="block text-sm tracking-[0.4em]">Padel</span>
            <span className="mt-1 block text-5xl leading-tight text-lime">
              Courts
            </span>
            <span className="mt-[2px] block text-sm tracking-[0.4em]">
              Booking
            </span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.2)}
            className="mt-3 max-w-[300px] text-xs leading-relaxed text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)]"
          >
            Book your court in seconds. Private coaching and gear, all in one
            place.
          </motion.p>

          <motion.button
            {...fadeUp(0.3)}
            type="button"
            onClick={() => {
              setShopOpen(false);
              setOpenTab("court");
            }}
            whileTap={{ scale: 0.97 }}
            className="group mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-7 py-3.5 text-base font-semibold text-ink shadow-[0_8px_30px_-6px_rgba(204,255,0,0.55)] transition hover:brightness-95"
          >
            Book Court Now
            <ArrowUpRight className="size-4 transition group-hover:rotate-45" />
          </motion.button>
        </div>
      </div>

      <BottomNav
        active={active}
        onHome={goHome}
        onPrivate={goPrivate}
        onShop={goShop}
      />

      <AnimatePresence>
        {openTab !== null && (
          <BookingModal
            key={openTab}
            initialTab={openTab}
            catalog={catalog}
            onClose={() => setOpenTab(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shopOpen && (
          <ShopModal
            key="shop-modal"
            products={catalog.products}
            onClose={() => setShopOpen(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
