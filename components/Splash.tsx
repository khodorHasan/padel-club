"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

const SPLASH_MS = 1800;

export default function Splash({ onDone }: { onDone?: () => void }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDone(true);
      onDone?.();
    }, SPLASH_MS);
    return () => clearTimeout(id);
  }, [onDone]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="splash"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] grid place-items-center bg-brand-blue"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Image
              src="/logo.webp"
              alt="B.Padel"
              width={512}
              height={512}
              priority
              className="h-28 w-auto"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}