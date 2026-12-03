"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  MapPin,
} from "lucide-react";
import BookingModal, { type HubTab } from "@/components/BookingModal";
import { BOOKING_HISTORY, CLUB, MAPS_URL } from "@/lib/club";

const HERO_SRC = "/court-1.webp";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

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
      {/* Background photo, no overlay */}
      <Image
        src={HERO_SRC}
        alt=""
        fill
        priority
        sizes="(max-width: 448px) 100vw, 448px"
        className="object-cover object-center"
      />

      <div className="relative z-10 flex min-h-dvh flex-col px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        {/* TOP: location and opening hours */}
        <motion.div {...fadeUp(0)}>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${CLUB.location} in Google Maps`}
            className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 pr-4 backdrop-blur-md transition hover:border-white/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-blue">
              <MapPin className="size-4 text-white" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {CLUB.location}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-white/65">
                <Clock className="size-3" />
                Open daily {CLUB.opensHour}:00 – {CLUB.closesHour}:00
              </span>
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-white/70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </motion.div>

        {/* Spacer pushes the sections apart */}
        <div className="flex-1" />

        {/* CENTER: booking history */}
        <motion.section {...fadeUp(0.15)}>
          <h2 className="mb-4 font-display text-sm uppercase tracking-widest">
            Your bookings
          </h2>
          <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
            {BOOKING_HISTORY.map((b) => (
              <article
                key={`${b.court}-${b.date}-${b.time}`}
                className="w-[230px] shrink-0 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold leading-snug">{b.court}</p>
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-brand-blue px-2 py-0.5 text-[10px] font-medium">
                    <CheckCircle2 className="size-3" />
                    {b.status}
                  </span>
                </div>
                <p className="mt-4 text-xs text-white/70">{b.date}</p>
                <p className="mt-1 text-xs text-white/50">{b.time}</p>
              </article>
            ))}
          </div>
        </motion.section>

        <div className="flex-1" />

        {/* BOTTOM: booking CTA */}
        <motion.div {...fadeUp(0.3)}>
          <h2 className="mb-4 font-display text-sm uppercase tracking-widest">
            Reserve your court
          </h2>
          <motion.button
            type="button"
            onClick={() => setOpenTab("court")}
            whileTap={{ scale: 0.97 }}
            className="group flex w-full items-center justify-between rounded-full border border-white/20 bg-white/10 py-2 pr-2 pl-6 text-sm font-medium backdrop-blur-md transition hover:border-white/50"
          >
            Booking Now
            <span className="grid size-11 place-items-center rounded-full bg-brand-blue text-white transition group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </motion.button>

          <button
            type="button"
            onClick={() => setOpenTab("coach")}
            className="mt-4 w-full text-center text-xs text-white/65 transition hover:text-white"
          >
            Private coaching session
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
    </main>
  );
}