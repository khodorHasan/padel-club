"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import BookingModal, { type HubTab } from "@/components/BookingModal";
import { HERO_IMAGES, HERO_INTERVAL_MS } from "@/lib/content";

const copy = {
  body: "Fast, tactical, and fun. Book your court in under a minute, or go private with your coach.",
  bookCta: "Book a court",
  privateCta: "Private session",
  location: "Batroun, next to Sushi Cravings",
  hours: "Open daily, 10:00 – 22:00",
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: "easeOut" as const },
});

export default function Welcome({ autoOpen = false }: { autoOpen?: boolean }) {
  const [openTab, setOpenTab] = useState<HubTab | null>(null);
  const [index, setIndex] = useState(0);
  const [autoOpened, setAutoOpened] = useState(false);

  useEffect(() => {
    if (HERO_IMAGES.length < 2) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % HERO_IMAGES.length);
    }, HERO_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);
 useEffect(() => {
    if (autoOpen && !autoOpened) {
      setOpenTab("court");
      setAutoOpened(true);
    }
  }, [autoOpen, autoOpened]);
  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-ink">
      {/* Rotating background photos */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={HERO_IMAGES[index]}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.4, ease: "easeInOut" },
              scale: { duration: 7, ease: "linear" },
            }}
          >
            <Image
              src={HERO_IMAGES[index]}
              alt=""
              fill
              priority={index === 0}
              sizes="(max-width: 448px) 100vw, 448px"
              className="object-cover object-center grayscale-[30%]"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-ink/60 via-ink/70 to-ink" />

      <div className="relative z-10 flex flex-1 flex-col items-center px-6 pt-[max(env(safe-area-inset-top),2.5rem)] pb-[max(env(safe-area-inset-bottom),2rem)] text-center">
        <motion.div {...fadeUp(0)} className="mt-6">
          <Image
            src="/logo.webp"
            alt="B.Padel"
            width={512}
            height={512}
            priority
className="h-16 w-auto"          />
        </motion.div>

        <div className="flex flex-1 flex-col items-center justify-center">
          <motion.h1
            {...fadeUp(0.1)}
            className="font-display text-2xl leading-[1.25] uppercase sm:text-3xl"
          >
            Experience <span className="text-lime">the</span>
            <br />
            <span className="text-lime">true energy</span>
            <br />
            of padel
          </motion.h1>

          <motion.p
            {...fadeUp(0.2)}
            className="mt-5 max-w-[280px] text-sm leading-snug text-white/80"
          >
            {copy.body}
          </motion.p>
        </div>

        <div className="w-full space-y-3">
          <motion.button
            {...fadeUp(0.3)}
            type="button"
            onClick={() => setOpenTab("court")}
            whileTap={{ scale: 0.97 }}
            className="group flex w-full items-center justify-between rounded-full bg-lime py-2 pr-2 pl-6 text-sm font-medium text-ink transition hover:scale-[1.01]"
          >
            {copy.bookCta}
            <span className="grid size-10 place-items-center rounded-full bg-ink text-lime transition group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </motion.button>

          <motion.button
            {...fadeUp(0.4)}
            type="button"
            onClick={() => setOpenTab("coach")}
            whileTap={{ scale: 0.97 }}
            className="group flex w-full items-center justify-between rounded-full bg-white py-2 pr-2 pl-6 text-sm font-medium text-ink transition hover:scale-[1.01]"
          >
            {copy.privateCta}
            <span className="grid size-10 place-items-center rounded-full bg-ink text-white transition group-hover:rotate-45">
              <ArrowUpRight className="size-4" />
            </span>
          </motion.button>
        </div>

        <motion.div
          {...fadeUp(0.5)}
          className="mt-8 flex w-full flex-col gap-2 border-t border-white/15 pt-5 text-left text-xs text-white/75"
        >
          <p className="flex items-center gap-2">
            <MapPin className="size-3.5 shrink-0 text-lime" />
            {copy.location}
          </p>
          <p className="flex items-center gap-2">
            <Clock className="size-3.5 shrink-0 text-lime" />
            {copy.hours}
          </p>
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