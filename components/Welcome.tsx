"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import BookingModal from "@/components/BookingModal";
import { HERO_IMAGE } from "@/lib/content";

export default function Welcome() {
  const [open, setOpen] = useState(false);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-ink">
      {/* Background: tennis balls photo, darkened */}
      <div className="absolute inset-0 z-0">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-center grayscale-[30%]"
        />
      </div>
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-ink/60 via-ink/70 to-ink" />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pt-[max(env(safe-area-inset-top),2rem)] pb-[max(env(safe-area-inset-bottom),2rem)] text-center">
        {/* Logo mark, in place of the dot icon */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <Image
            src="/logo.webp"
            alt="B.Padel"
            width={512}
            height={512}
            priority
            className="h-20 w-auto drop-shadow-[0_0_24px_rgba(11,90,203,0.6)]"
          />
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          className="mt-14 text-[2.5rem] leading-[0.95] font-bold tracking-tight uppercase sm:text-5xl"
        >
          <span className="block">
            Experience <span className="text-lime">the</span>
          </span>
          <span className="block text-lime">True Energy</span>
          <span className="block">of Padel</span>
        </motion.h1>

        {/* Body */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mt-6 max-w-sm text-sm leading-relaxed text-white/80"
        >
          Fast-paced, tactical, and incredibly fun. Whether you want to master
          your technique, burn calories in an intense match, or just enjoy an
          active weekend with friends, our state-of-the-art courts are ready for
          your next game.
        </motion.p>

        {/* Reserve link */}
        <motion.button
          type="button"
          onClick={() => setOpen(true)}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
          whileTap={{ scale: 0.97 }}
          className="group mt-12 flex w-full items-center justify-between border-b-2 border-white pb-3 text-left text-2xl font-bold tracking-tight uppercase transition hover:border-lime hover:text-lime"
        >
          Reserve a court
          <ArrowUpRight className="size-7 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </motion.button>
      </div>

      <AnimatePresence>
        {open && <BookingModal onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </main>
  );
}
