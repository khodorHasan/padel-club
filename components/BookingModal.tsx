"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import {
  LayoutGrid,
  ShoppingBag,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import BookingPanel, { type BookingDetails } from "@/components/BookingPanel";
import ConfirmationModal from "@/components/ConfirmationModal";
import { CLUB, SHOP } from "@/lib/club";

export type HubTab = "court" | "coach" | "shop";

const TABS: { value: HubTab; label: string; icon: LucideIcon }[] = [
  { value: "court", label: "Court", icon: LayoutGrid },
  { value: "coach", label: "Coach", icon: UserRound },
  { value: "shop", label: "Shop", icon: ShoppingBag },
];

const GLASS = "border border-white/15 bg-white/10 backdrop-blur-md";
const GLASS_ACTIVE = "border border-white/60 bg-white/25 backdrop-blur-md text-white";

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
      {/* No blur: the hero photo stays visible above the sheet */}
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-black/20"
      />

      <AnimatePresence mode="wait">
        {booking ? (
          <ConfirmationModal key="confirm" booking={booking} onClose={onClose} />
        ) : (
          <motion.div
            key="hub"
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
            className="relative flex h-[80dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-ink shadow-2xl sm:rounded-3xl"
          >
            {/* Drag handle: the only area that drags the sheet */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 cursor-grab touch-none justify-center pt-3 pb-1"
            >
              <div className="h-1 w-10 rounded-full bg-white/40" />
            </div>

            {/* Title */}
            <div className="flex shrink-0 items-start justify-between px-5 pt-3 pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-white/50">
                  {CLUB.name}
                </p>
                <h2 className="mt-1 font-display text-base uppercase">
                  Book a court
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className={`grid size-9 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Tabs */}
            <div role="tablist" className="flex shrink-0 gap-2 px-5">
              {TABS.map(({ value, label, icon: Icon }) => {
                const active = tab === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(value)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-xs font-medium transition ${
                      active ? GLASS_ACTIVE : `${GLASS} text-white/70`
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Active tab content. Court and Coach stay mounted so their selections survive tab changes. */}
            <div className="relative flex min-h-0 flex-1 flex-col pt-4">
              <div hidden={tab !== "court"} className="flex min-h-0 flex-1 flex-col">
                <BookingPanel mode="court" onConfirm={setBooking} />
              </div>
              <div hidden={tab !== "coach"} className="flex min-h-0 flex-1 flex-col">
                <BookingPanel mode="coach" onConfirm={setBooking} />
              </div>

              {tab === "shop" && (
                <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-5 pb-6">
                  {SHOP.map((s) => (
                    <div
                      key={s.label}
                      className={`flex items-center justify-between rounded-2xl p-4 ${GLASS}`}
                    >
                      <p className="text-sm font-medium">{s.label}</p>
                      <p className="text-lg font-semibold">
                        {"free" in s && s.free ? "Free" : `${CLUB.currency}${s.price}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}