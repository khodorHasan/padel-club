"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useDragControls } from "motion/react";
import { BadgeCheck, ChevronDown } from "lucide-react";
import type { BookingDetails } from "@/components/BookingPanel";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <span className="text-xs text-white/50">{label}</span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  );
}

export default function ConfirmationModal({
  booking,
  onClose,
}: {
  booking: BookingDetails;
  onClose: () => void;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const dragControls = useDragControls();
  const isCoach = booking.kind === "coach";

  const dateLabel = booking.date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={isCoach ? "Session confirmed" : "Booking confirmed"}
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
      className="relative z-10 flex max-h-[80dvh] w-full flex-col rounded-t-3xl border-t border-white/10 bg-[#0c0e12]/95 shadow-2xl backdrop-blur-xl"
    >
      <div
        onPointerDown={(e) => dragControls.start(e)}
        className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1"
      >
        <div className="h-1 w-10 rounded-full bg-white/35" />
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-4">
        <div className="flex flex-col items-center text-center">
          <span className="grid size-16 place-items-center rounded-full bg-lime text-ink">
            <BadgeCheck className="size-8" strokeWidth={2.25} />
          </span>
          <h2 className="mt-4 font-display text-base uppercase">
            {isCoach ? "Session confirmed" : "Booking confirmed"}
          </h2>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-white/60">
            {isCoach
              ? "Your coaching session is booked."
              : "Your court is booked."}
          </p>
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5">
          <button
            type="button"
            onClick={() => setDetailsOpen((o) => !o)}
            aria-expanded={detailsOpen}
            className="flex w-full items-center justify-between px-4 py-3.5 text-sm font-medium"
          >
            Booking details
            <ChevronDown
              className={`size-4 transition-transform duration-300 ${detailsOpen ? "rotate-180" : ""}`}
            />
          </button>

          {detailsOpen && (
            <div className="divide-y divide-white/10 border-t border-white/10 px-4">
              <Row
                label={isCoach ? "Session" : "Court"}
                value={booking.court}
              />
              <Row label="Date" value={dateLabel} />
              <Row label="Time" value={booking.time} />
              <Row label="Player" value={booking.name} />
              <Row label="Phone" value={booking.phone} />
              <Row label="Booking ID" value={booking.id} />
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-white/10 px-5 pt-4 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
        <Link
          href="/account"
          onClick={onClose}
          className="block w-full rounded-full bg-lime py-4 text-center text-sm font-semibold text-ink transition hover:brightness-95 active:scale-[0.98]"
        >
          View booking
        </Link>
      </div>
    </motion.div>
  );
}
