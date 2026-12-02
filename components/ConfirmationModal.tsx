"use client";

import { motion, useDragControls } from "motion/react";
import { BadgeCheck, Bell, Navigation, Ticket } from "lucide-react";
import type { BookingDetails } from "@/components/BookingPanel";

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-xs text-white/50">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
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
  const dragControls = useDragControls();

  const dateLabel = booking.date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Booking confirmed"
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
      <div
        onPointerDown={(e) => dragControls.start(e)}
        className="-mx-5 -mt-3 mb-2 flex cursor-grab touch-none justify-center px-5 py-3"
      >
        <div className="h-1.5 w-12 rounded-full bg-white/20" />
      </div>

      {/* Success header */}
      <div className="flex flex-col items-center text-center">
        <div className="grid size-20 place-items-center rounded-full bg-lime/10 shadow-[0_0_40px_rgba(204,255,0,0.25)]">
          <BadgeCheck className="size-12 text-lime" strokeWidth={2.25} />
        </div>
        <h2 className="mt-4 text-xl font-bold">Booking Confirmed!</h2>
        <p className="mt-1 text-xs leading-relaxed text-white/60">
          Your padel court has been successfully booked.
          <br />
          Get ready to play!
        </p>
      </div>

      {/* Booking details */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Ticket className="size-4 text-lime" />
          Your booking details
        </div>
        <p className="mt-3 text-base font-bold">{booking.court}</p>
        <div className="mt-2 divide-y divide-white/10">
          <DetailRow label="Player" value={booking.name} />
          <DetailRow label="Phone" value={booking.phone} />
          <DetailRow label="Date" value={dateLabel} />
          <DetailRow label="Time" value={booking.time} />
          <DetailRow label="Booking ID" value={booking.id} />
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="text-base font-bold">You&apos;re all set!</p>
        <p className="mt-1 text-xs text-white/60">
          Arrive 10 minutes early and enjoy your game.
        </p>
      </div>

      <div className="mt-5 flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
        <Bell className="mt-0.5 size-4 shrink-0 text-lime" />
        <div>
          <p className="text-sm font-semibold">Booking Reminder</p>
          <p className="mt-1 text-xs leading-relaxed text-white/60">
            Please bring your padel racket, sports shoes, and comfortable
            playing gear.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <button
          type="button"
          className="w-full rounded-2xl bg-lime py-4 text-base font-bold text-ink transition hover:scale-[1.01] active:scale-95"
        >
          View Booking
        </button>
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 py-4 text-sm font-semibold transition hover:border-lime hover:text-lime active:scale-95"
        >
          <Navigation className="size-4" />
          Get Directions
        </button>
      </div>
    </motion.div>
  );
}
