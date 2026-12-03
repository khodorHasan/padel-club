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
import { CLUB, COACHING, COURTS, SHOP } from "@/lib/club";

export type HubTab = "court" | "coach" | "shop";

const TABS: { value: HubTab; label: string; icon: LucideIcon }[] = [
  { value: "court", label: "Court", icon: LayoutGrid },
  { value: "coach", label: "Coach", icon: UserRound },
  { value: "shop", label: "Shop", icon: ShoppingBag },
];

const GLASS = "border border-white/15 bg-black/35 backdrop-blur-md";
const GLASS_ACTIVE = "border border-white/60 bg-white/25 backdrop-blur-md text-white";

export default function BookingModal({
  onClose,
  initialTab = "court",
}: {
  onClose: () => void;
  initialTab?: HubTab;
}) {
  const [tab, setTab] = useState<HubTab>(initialTab);
  const [courtIdx, setCourtIdx] = useState(0);
  const [coachIdx, setCoachIdx] = useState(0);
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

  const options =
    tab === "court"
      ? COURTS.map((c, i) => ({ key: c.code, label: `${c.name} · ${c.code}`, active: courtIdx === i, pick: () => setCourtIdx(i) }))
      : COACHING.map((c, i) => ({ key: c.label, label: c.label, active: coachIdx === i, pick: () => setCoachIdx(i) }));

  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-md flex-col justify-end">
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-black/20"
      />

      {booking ? (
        <ConfirmationModal key="confirm" booking={booking} onClose={onClose} />
      ) : (
        <>
          {/* Top area over the photo: brand, tabs, and options */}
          <div className="relative z-10 flex shrink-0 flex-col gap-3 px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-xs uppercase tracking-[0.25em]">
                {CLUB.name}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className={`grid size-9 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
              >
                <X className="size-4" />
              </button>
            </div>

            <div role="tablist" className="flex gap-2">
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

            {tab !== "shop" && (
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5">
                {options.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    onClick={o.pick}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                      o.active ? "bg-brand-blue text-white" : `${GLASS} text-white/80`
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom sheet: fixed height, matches the reference */}
          <motion.div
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
            className="relative z-10 flex h-[52dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-white/10 bg-[#0c0e12]/90 shadow-2xl backdrop-blur-xl"
          >
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1"
            >
              <div className="h-1 w-10 rounded-full bg-white/35" />
            </div>

            {tab === "shop" ? (
              <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-4">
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
            ) : (
              <>
                {/* Both panels stay mounted so selections survive tab changes */}
                <div className={tab === "court" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
                  <BookingPanel mode="court" courtIdx={courtIdx} onConfirm={setBooking} />
                </div>
                <div className={tab === "coach" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
                  <BookingPanel mode="coach" coachIdx={coachIdx} onConfirm={setBooking} />
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}