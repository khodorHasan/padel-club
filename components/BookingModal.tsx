"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { LayoutGrid, ShoppingBag, UserRound, X, type LucideIcon } from "lucide-react";
import BookingPanel, { type BookingDetails } from "@/components/BookingPanel";
import ConfirmationModal from "@/components/ConfirmationModal";

export type HubTab = "court" | "coach" | "shop";

const TABS: { value: HubTab; label: string; icon: LucideIcon }[] = [
  { value: "court", label: "Court", icon: LayoutGrid },
  { value: "coach", label: "Coach", icon: UserRound },
  { value: "shop", label: "Shop", icon: ShoppingBag },
];

function ComingSoon({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/20 bg-white/5 px-6 py-10 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-lime/15 text-lime">
        <Icon className="size-6" />
      </span>
      <p className="mt-4 font-display text-xs uppercase tracking-widest">
        {title}
      </p>
      <p className="mt-3 max-w-xs text-sm leading-snug text-white/65">{text}</p>
      <span className="mt-5 rounded-full bg-white/10 px-3 py-1 text-[10px] uppercase tracking-wider text-white/70">
        Coming soon
      </span>
    </div>
  );
}

export default function BookingModal({
  onClose,
  initialTab = "court",
}: {
  onClose: () => void;
  initialTab?: HubTab;
}) {
  const [tab, setTab] = useState<HubTab>(initialTab);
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
          <ConfirmationModal key="confirm" booking={booking} onClose={onClose} />
        ) : (
          <motion.div
            key="hub"
            role="dialog"
            aria-modal="true"
            aria-label="Reserve"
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
              <div className="h-1.5 w-12 rounded-full bg-white/25" />
            </div>

            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-sm uppercase tracking-widest">
                Reserve
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid size-9 place-items-center rounded-full border border-white/20 bg-white/5 transition hover:border-lime hover:text-lime"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Category cards */}
            <div role="tablist" className="grid grid-cols-3 gap-2">
              {TABS.map(({ value, label, icon: Icon }) => {
                const active = tab === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(value)}
                    className={`flex flex-col items-center gap-2 rounded-2xl py-4 transition ${
                      active
                        ? "bg-lime text-ink"
                        : "border border-white/15 bg-white/5 text-white hover:border-lime/60"
                    }`}
                  >
                    <Icon className="size-5" />
                    <span className="text-xs font-medium">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              {/* Kept mounted so the selected date and slot survive tab changes */}
              <div hidden={tab !== "court"}>
                <BookingPanel onConfirm={setBooking} />
              </div>

              {tab === "coach" && (
                <ComingSoon
                  icon={UserRound}
                  title="Private coaching"
                  text="Book a session with one of our coaches. Choose your coach and your time."
                />
              )}

              {tab === "shop" && (
                <ComingSoon
                  icon={ShoppingBag}
                  title="Padel shop"
                  text="Rackets, balls, and gear for your next game."
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}