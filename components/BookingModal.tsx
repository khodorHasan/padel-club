"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { X } from "lucide-react";
import BookingPanel, { type BookingDetails } from "@/components/BookingPanel";
import ConfirmationModal from "@/components/ConfirmationModal";

export default function BookingModal({ onClose }: { onClose: () => void }) {
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const dragControls = useDragControls();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <AnimatePresence mode="wait">
        {booking ? (
          <ConfirmationModal
            key="confirm"
            booking={booking}
            onClose={onClose}
          />
        ) : (
          <motion.div
            key="book"
            role="dialog"
            aria-modal="true"
            aria-label="Book a court"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120) onClose();
            }}
            className="no-scrollbar relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-ink px-5 pt-3 pb-[max(env(safe-area-inset-bottom),1.25rem)] shadow-2xl sm:rounded-3xl"
          >
            {/* Drag only from the handle, so the content can scroll */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="-mx-5 -mt-3 mb-2 flex cursor-grab touch-none justify-center px-5 py-3"
            >
              <div className="h-1.5 w-12 rounded-full bg-white/20" />
            </div>

            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Book a court</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 transition hover:border-lime hover:text-lime"
              >
                <X className="size-4" />
              </button>
            </div>

            <BookingPanel onConfirm={setBooking} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
