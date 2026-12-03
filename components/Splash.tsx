"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";

const SPLASH_MS = 1800;
// Strong ease-in-out so the curtain drops smoothly and accelerates out of view.
const DROP_EASE = [0.76, 0, 0.24, 1] as const;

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
          exit={{ y: "100%" }}
          transition={{ duration: 0.7, ease: DROP_EASE }}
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