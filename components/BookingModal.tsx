"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { X } from "lucide-react";
import BookingPanel, { type BookingDetails } from "@/components/BookingPanel";
import ConfirmationModal from "@/components/ConfirmationModal";
import type { Catalog } from "@/lib/catalog";
import { CLUB, SHOP } from "@/lib/club";

export type HubTab = "court" | "coach" | "shop";

const GLASS = "border border-white/15 bg-black/35 backdrop-blur-md";
const GLASS_ACTIVE =
  "border border-white/60 bg-white/25 backdrop-blur-md text-white";

export default function BookingModal({
  catalog,
  onClose,
  initialTab = "court",
}: {
  catalog: Catalog;
  onClose: () => void;
  initialTab?: HubTab;
}) {
  const tab = initialTab;
  const [courtId, setCourtId] = useState(catalog.courts[0]?.id ?? "");
  const [packageCode, setPackageCode] = useState(
    catalog.packages[0]?.code ?? "",
  );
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
      ? catalog.courts.map((c) => ({
          key: c.id,
          label: `${c.name} · ${c.code}`,
          active: courtId === c.id,
          pick: () => setCourtId(c.id),
        }))
      : catalog.packages.map((p) => ({
          key: p.code,
          label: p.label,
          active: packageCode === p.code,
          pick: () => setPackageCode(p.code),
        }));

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
          {tab !== "shop" && (
            <div className="relative z-10 shrink-0 px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-3">
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5">
                {options.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    onClick={o.pick}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                      o.active
                        ? "bg-brand-blue text-white"
                        : `${GLASS} text-white/80`
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          )}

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
            <div className="flex shrink-0 items-center px-3 pt-2 pb-1">
              <div className="size-9 shrink-0" />
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex h-7 flex-1 cursor-grab touch-none items-center justify-center"
              >
                <div className="h-1 w-10 rounded-full bg-white/35" />
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className={`grid size-9 shrink-0 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
              >
                <X className="size-4" />
              </button>
            </div>

            {tab === "shop" && (
              <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-4">
                {SHOP.map((s) => (
                  <div
                    key={s.label}
                    className={`flex items-center justify-between rounded-2xl p-4 ${GLASS}`}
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

            {tab === "court" && (
              <BookingPanel
                mode="court"
                catalog={catalog}
                courtId={courtId}
                packageCode={packageCode}
                onConfirm={setBooking}
              />
            )}

            {tab === "coach" && (
              <BookingPanel
                mode="coach"
                catalog={catalog}
                courtId={courtId}
                packageCode={packageCode}
                onConfirm={setBooking}
              />
            )}
          </motion.div>
        </>
      )}
    </div>
  );
}
