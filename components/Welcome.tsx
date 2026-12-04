"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, UserRound } from "lucide-react";
import BookingModal, { type HubTab } from "@/components/BookingModal";
import BottomNav, { type NavKey } from "@/components/BottomNav";
import ShopModal from "@/components/ShopModal";
import type { Catalog } from "@/lib/catalog";

const HERO_SRC = "/court-1.webp";
const GLASS = "border border-white/15 bg-black/30 backdrop-blur-md";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

export default function Welcome({
  autoOpen = false,
  catalog,
}: {
  autoOpen?: boolean;
  catalog: Catalog;
}) {
  const [openTab, setOpenTab] = useState<HubTab | null>(null);
  const [shopOpen, setShopOpen] = useState(false);
  const [autoOpened, setAutoOpened] = useState(false);

  // Open the booking hub once, right after the splash ends
  useEffect(() => {
    if (autoOpen && !autoOpened) {
      setOpenTab("court");
      setAutoOpened(true);
    }
  }, [autoOpen, autoOpened]);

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

      <div className="relative z-10 flex min-h-dvh flex-col px-6 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[calc(env(safe-area-inset-bottom)+7rem)]">
        {/* Header: account only */}
        <header className="flex justify-end">
          <Link
            href="/account"
            aria-label="Account"
            className={`grid size-10 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
          >
            <UserRound className="size-4" />
          </Link>
        </header>

        {/* Title, copy, and CTA sit in the upper part of the photo */}
        <div className="mt-[14vh] flex flex-col items-center text-center">
          <motion.h1
            {...fadeUp(0.1)}
            className="font-display uppercase drop-shadow-[0_2px_16px_rgba(0,0,0,0.6)]"
          >
            <span className="block text-xs tracking-[0.4em] text-white/90">
              Padel
            </span>
            <span className="mt-3 block text-4xl leading-tight">Courts</span>
            <span className="mt-2 block text-xs tracking-[0.4em] text-white/90">
              Booking
            </span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.2)}
            className="mt-5 max-w-[260px] text-sm leading-relaxed text-white/85 drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]"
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
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-brand-blue px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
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
