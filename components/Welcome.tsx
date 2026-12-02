"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronsRight } from "lucide-react";
import BookingModal from "@/components/BookingModal";
import { content, HERO_IMAGE } from "@/lib/content";

export default function Welcome() {
  const [open, setOpen] = useState(false);

  return (
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col overflow-hidden bg-[#0a0f0a]">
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

      {/* Fade into dark at the bottom so the text is readable */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-[#0a0f0a]/10 via-[#0a0f0a]/30 to-[#0a0f0a] " />

      <div className="relative z-10 flex flex-1 flex-col px-6 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
        {/* Top logo mark */}
        <div className="flex justify-center pt-6">
          <div className="grid size-11 place-items-center rounded-2xl bg-[#CCFF00] text-[#0a0f0a] shadow-[0_0_30px_rgba(204,255,0,0.35)]">
            <ChevronsRight className="size-6" strokeWidth={3} />
          </div>
        </div>

        <div className="mt-auto">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-[2.25rem] leading-[1.1] font-semibold tracking-tight text-white sm:text-4xl"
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
            className="mt-8 w-full rounded-2xl bg-white py-4 text-base font-semibold text-[#0a0f0a] shadow-lg transition hover:bg-[#CCFF00]"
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
