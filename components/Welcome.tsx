"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Clock, Info, MapPin, X } from "lucide-react";
import BookingModal, { type HubTab } from "@/components/BookingModal";
import { CLUB, MAPS_URL } from "@/lib/club";

const HERO_SRC = "/court-1.webp";
const GLASS = "border border-white/15 bg-black/30 backdrop-blur-md";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

function AboutCard({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div onClick={onClose} className="absolute inset-0 bg-black/40" />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
        className="relative w-full rounded-t-3xl bg-ink p-6 pb-[max(env(safe-area-inset-bottom),1.5rem)]"
      >
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-xs uppercase tracking-[0.25em]">About</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`grid size-9 place-items-center rounded-full ${GLASS}`}
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="text-sm leading-relaxed text-white/75">
          {CLUB.name} is a padel club in Batroun. Courts, private coaching, and gear, all in one place.
        </p>
        <div className="mt-5 space-y-3 text-sm">
          <p className="flex items-center gap-3">
            <MapPin className="size-4 text-white/60" />
            {CLUB.location}
          </p>
          <p className="flex items-center gap-3">
            <Clock className="size-4 text-white/60" />
            Open daily {CLUB.opensHour}:00 – {CLUB.closesHour}:00
          </p>
          <a href={`tel:${CLUB.phone.replace(/\s/g, "")}`} className="flex items-center gap-3">
            <Info className="size-4 text-white/60" />
            {CLUB.phone}
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Welcome({ autoOpen = false }: { autoOpen?: boolean }) {
  const [openTab, setOpenTab] = useState<HubTab | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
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

      <div className="relative z-10 flex min-h-dvh flex-col px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        {/* Header: opening hours on the left, map and about on the right */}
        <motion.header {...fadeUp(0)} className="flex items-center justify-between">
          <div className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs ${GLASS}`}>
            <Clock className="size-3.5 text-white/80" />
            <span>
              {CLUB.opensHour}:00 – {CLUB.closesHour}:00
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open location in Google Maps"
              className={`grid size-10 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
            >
              <MapPin className="size-4" />
            </a>
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className={`rounded-full px-4 py-2.5 text-xs font-medium transition hover:border-white/50 ${GLASS}`}
            >
              About
            </button>
          </div>
        </motion.header>

        {/* Center: short title, like the reference */}
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <motion.h1
            {...fadeUp(0.1)}
            className="font-display uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]"
          >
            <span className="block text-xs tracking-[0.4em] text-white/85">Padel</span>
            <span className="mt-2 block text-4xl leading-none">Courts</span>
            <span className="mt-2 block text-xs tracking-[0.4em] text-white/85">Booking</span>
          </motion.h1>
        </div>

        {/* Bottom: primary CTA */}
        <motion.div {...fadeUp(0.2)} className="space-y-3">
          <motion.button
            type="button"
            onClick={() => setOpenTab("court")}
            whileTap={{ scale: 0.97 }}
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue py-4 text-sm font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            Book a court
            <ArrowUpRight className="size-4 transition group-hover:rotate-45" />
          </motion.button>
          <button
            type="button"
            onClick={() => setOpenTab("coach")}
            className="w-full text-center text-xs text-white/75 transition hover:text-white"
          >
            Private session
          </button>
        </motion.div>
      </div>

      <AnimatePresence>
        {openTab !== null && (
          <BookingModal
            key="booking-modal"
            initialTab={openTab}
            onClose={() => setOpenTab(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aboutOpen && <AboutCard onClose={() => setAboutOpen(false)} />}
      </AnimatePresence>
    </main>
  );
}