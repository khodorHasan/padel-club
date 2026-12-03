"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  CalendarDays,
  ShoppingBag,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import BookingModal, { type HubTab } from "@/components/BookingModal";
import { MAPS_URL } from "@/lib/club";

const HERO_SRC = "/court-1.webp";
const LOCATION_LABEL = "Click For Location";
const GLASS = "border border-white/15 bg-black/30 backdrop-blur-md";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

// Buttons with a leading icon, in the same style as Shop
function IconButton({
  icon: Icon,
  label,
  onClick,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-full transition hover:border-white/50 ${className}`}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}

export default function Welcome({ autoOpen = false }: { autoOpen?: boolean }) {
  const [openTab, setOpenTab] = useState<HubTab | null>(null);
  const [autoOpened, setAutoOpened] = useState(false);

  // Open the booking hub once, right after the splash ends
  useEffect(() => {
    if (autoOpen && !autoOpened) {
      setOpenTab("court");
      setAutoOpened(true);
    }
  }, [autoOpen, autoOpened]);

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

      <div className="relative z-10 flex min-h-dvh flex-col px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
        {/* Header: user icon on the left, location link on the right */}
        <motion.header {...fadeUp(0)} className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Account"
            className={`grid size-10 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
          >
            <UserRound className="size-4" />
          </button>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${LOCATION_LABEL} in Google Maps`}
            className={`text-sm font-medium underline underline-offset-4 transition hover:border-white/50 text-lime`}
          >
            {LOCATION_LABEL}
          </a>
        </motion.header>

        {/* Title, raised above the centre */}
        <div className="flex flex-1 flex-col items-center justify-center pb-16 text-center">
          <motion.h1
            {...fadeUp(0.1)}
            className="font-display uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]"
          >
            <span className="block text-sm tracking-[0.4em] text-white/85">Padel</span>
            <span className="mt-2 block text-5xl leading-none text-lime">Courts</span>
            <span className="mt-2 block text-sm tracking-[0.4em] text-white/85">Booking</span>
          </motion.h1>
        </div>

        {/* Actions, raised from the bottom edge */}
        <motion.div {...fadeUp(0.2)} className="mb-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <IconButton
              icon={UserRound}
              label="Private session"
              onClick={() => setOpenTab("coach")}
              className={`py-3.5 text-xs font-medium ${GLASS}`}
            />
            <IconButton
              icon={ShoppingBag}
              label="Shop"
              onClick={() => setOpenTab("shop")}
              className={`py-3.5 text-xs font-medium ${GLASS}`}
            />
          </div>

          <motion.button
            type="button"
            onClick={() => setOpenTab("court")}
            whileTap={{ scale: 0.97 }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue py-4 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            <CalendarDays className="size-4" />
            Book a court
          </motion.button>
        </motion.div>
      </div>

      <AnimatePresence>
        {openTab !== null && (
          <BookingModal
            key={openTab}
            initialTab={openTab}
            onClose={() => setOpenTab(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}