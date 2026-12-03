"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
import { CLUB, COACHING, SHOP } from "@/lib/club";
import { HERO_IMAGES } from "@/lib/content";

export type HubTab = "court" | "coach" | "shop";

const TABS: { value: HubTab; label: string; icon: LucideIcon }[] = [
  { value: "court", label: "Court", icon: LayoutGrid },
  { value: "coach", label: "Coach", icon: UserRound },
  { value: "shop", label: "Shop", icon: ShoppingBag },
];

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
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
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
            className="relative flex max-h-[80dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-ink shadow-2xl sm:rounded-3xl"
          >
            {/* Photo header */}
            <div className="relative h-36 shrink-0">
              <Image
                src={HERO_IMAGES[0]}
                alt=""
                fill
                sizes="448px"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-ink/40 via-ink/60 to-ink" />

              {/* Drag handle, the only area that drags the sheet */}
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="absolute inset-x-0 top-0 flex cursor-grab touch-none justify-center pt-3 pb-4"
              >
                <div className="h-1 w-10 rounded-full bg-white/50" />
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute top-4 right-4 grid size-9 place-items-center rounded-full border border-white/25 bg-black/30 backdrop-blur-md transition hover:border-white/60"
              >
                <X className="size-4" />
              </button>

              <div className="absolute inset-x-5 bottom-4">
                <p className="text-[11px] uppercase tracking-widest text-white/60">
                  {CLUB.name}
                </p>
                <h2 className="mt-1 font-display text-base uppercase">
                  Book a court
                </h2>
              </div>
            </div>

            {/* Tabs */}
            <div role="tablist" className="flex shrink-0 gap-2 px-5 pt-4">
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
                      active
                        ? "bg-white text-ink"
                        : "border border-white/15 bg-white/5 text-white/70 hover:border-white/40"
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable content */}
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
              {/* Kept mounted so the selection survives tab changes */}
              <div hidden={tab !== "court"}>
                <BookingPanel onConfirm={setBooking} />
              </div>

              {tab === "coach" && (
                <div className="space-y-3">
                  {COACHING.map((c) => (
                    <div
                      key={c.label}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <div>
                        <p className="text-sm font-medium">{c.label}</p>
                        <p className="mt-0.5 text-xs text-white/50">{c.unit}</p>
                      </div>
                      <p className="text-lg font-semibold">
                        {CLUB.currency}
                        {c.price}
                      </p>
                    </div>
                  ))}
                  <p className="pt-2 text-center text-xs text-white/40">
                    Coach booking is coming next.
                  </p>
                </div>
              )}

              {tab === "shop" && (
                <div className="space-y-3">
                  {SHOP.map((s) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <p className="text-sm font-medium">{s.label}</p>
                      <p className="text-lg font-semibold">
                        {"free" in s && s.free
                          ? "Free"
                          : `${CLUB.currency}${s.price}`}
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