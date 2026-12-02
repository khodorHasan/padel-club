"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import BookingModal from "@/components/BookingModal";
import { content, HERO_IMAGE } from "@/lib/content";

export default function Welcome() {
  const [open, setOpen] = useState(false);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-ink">
      {/* Background photo */}
      <div className="absolute inset-0 z-0">
        <Image
          src={HERO_IMAGE}
          alt="Padel court"
          fill
          priority
          sizes="(max-width: 448px) 100vw, 448px"
          className="object-cover object-center"
        />
      </div>

      {/* Blue tint from the logo, fading into dark for readable text */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-brand-blue/20 via-ink/30 to-ink" />

      <div className="relative z-10 flex flex-1 flex-col px-6 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
        <div className="flex justify-center pt-6">
          <Image
            src="/logo.webp"
            alt="B.Padel"
            width={512}
            height={512}
            priority
            className="h-20 w-auto drop-shadow-[0_0_24px_rgba(11,90,203,0.6)]"
          />
        </div>

        <div className="mt-auto">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-[2.25rem] leading-[1.1] font-bold tracking-tight text-white sm:text-4xl"
          >
            {content.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="mt-4 text-sm leading-relaxed text-white/70"
          >
            {content.subheadline}
          </motion.p>

          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="mt-8 w-full rounded-2xl bg-white py-4 text-base font-semibold text-ink shadow-lg transition hover:bg-lime"
          >
            {content.cta}
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {open && <BookingModal onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </main>
  );
}
