"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Timer,
  X,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Catalog } from "@/lib/catalog";
import { CLUB } from "@/lib/club";

export type BookingDetails = {
  id: string;
  court: string;
  date: Date;
  time: string;
  name: string;
  phone: string;
  kind: "court" | "coach";
};

export type FlowMode = "court" | "coach";
type Duration = 60 | 90 | 120;
type Slot = { starts_at: string; label: string; is_free: boolean };

const COURT_DURATIONS: { minutes: Duration; label: string }[] = [
  { minutes: 60, label: "1 hour" },
  { minutes: 90, label: "1h 30m" },
  { minutes: 120, label: "2 hours" },
];

const STRIP_DAYS = 14;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const ERRORS: Record<string, string> = {
  slot_taken: "That time was just booked. Please choose another slot.",
  slot_in_past: "That time has already passed.",
  too_far_ahead: "That date is outside the booking window.",
  outside_opening_hours: "That time is outside opening hours.",
  invalid_slot: "Please choose a listed time slot.",
  invalid_name: "Please enter your full name.",
  invalid_phone: "Please enter a valid phone number.",
  court_unavailable: "This court is not available right now.",
  coach_unavailable: "This coach is not available right now.",
  invalid_package: "This session is not available right now.",
};

const GLASS = "border border-white/10 bg-white/5";
const GLASS_ACTIVE = "border border-white/50 bg-white/15 text-white";
const PRIMARY_BTN =
  "min-w-[140px] rounded-full bg-lime px-7 py-3 text-sm font-semibold text-ink transition hover:brightness-95 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";
const INPUT = `${GLASS} w-full rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none sm:text-sm`;

const pad = (n: number) => String(n).padStart(2, "0");
const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => a.getTime() === b.getTime();
const isoDay = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const minutesToLabel = (m: number) =>
  `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

function rangeLabel(start: string, minutes: number) {
  const [h, m] = start.split(":").map(Number);
  return `${start} – ${minutesToLabel(h * 60 + m + minutes)}`;
}

const beirutTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Beirut",
  });

function SlotChip({
  label,
  active,
  disabled,
  onClick,
  className = "",
}: {
  label: string;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-xl px-4 py-2.5 text-xs font-medium transition disabled:cursor-not-allowed ${className} ${
        disabled
          ? "border border-white/5 bg-white/[0.03] text-white/25 line-through"
          : active
            ? GLASS_ACTIVE
            : `${GLASS} text-white/75 hover:border-white/30`
      }`}
    >
      {label}
    </button>
  );
}

function SectionHeader({
  icon: Icon,
  label,
  ariaLabel,
  onOpen,
}: {
  icon: LucideIcon;
  label: string;
  ariaLabel: string;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onOpen}
      className="mb-2.5 flex w-full items-center justify-between text-sm font-medium"
    >
      <span className="flex items-center gap-3">
        <span className={`grid size-9 place-items-center rounded-xl ${GLASS}`}>
          <Icon className="size-4" />
        </span>
        {label}
      </span>
      <ChevronRight className="size-4 text-white/50" />
    </button>
  );
}

function Popup({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="absolute inset-0 z-20 flex flex-col bg-[#0c0e12]"
    >
      <div className="flex shrink-0 items-center justify-between px-5 pt-4 pb-3">
        <p className="text-sm font-semibold">{title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className={`grid size-9 place-items-center rounded-full transition hover:border-white/50 ${GLASS}`}
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-5">
        {children}
      </div>
    </motion.div>
  );
}

function CalendarPopup({
  today,
  selected,
  onPick,
  onClose,
}: {
  today: Date;
  selected: Date;
  onPick: (d: Date) => void;
  onClose: () => void;
}) {
  const [monthIdx, setMonthIdx] = useState(0);
  const base = new Date(today.getFullYear(), today.getMonth() + monthIdx, 1);
  const daysInMonth = new Date(
    base.getFullYear(),
    base.getMonth() + 1,
    0,
  ).getDate();
  const offset = (base.getDay() + 6) % 7;
  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => new Date(base.getFullYear(), base.getMonth(), i + 1),
    ),
  ];
  const monthLabel = base.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <Popup title="Select a booking date" onClose={onClose}>
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={monthIdx === 0}
          onClick={() => setMonthIdx((m) => m - 1)}
          className={`grid size-9 place-items-center rounded-full transition disabled:opacity-25 ${GLASS}`}
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-sm font-medium">{monthLabel}</span>
        <button
          type="button"
          aria-label="Next month"
          disabled={monthIdx >= 1}
          onClick={() => setMonthIdx((m) => m + 1)}
          className={`grid size-9 place-items-center rounded-full transition disabled:opacity-25 ${GLASS}`}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS.map((w) => (
          <span
            key={w}
            className="pb-1 text-center text-[10px] uppercase tracking-wider text-white/40"
          >
            {w[0]}
          </span>
        ))}
        {cells.map((d, i) =>
          d === null ? (
            <span key={`empty-${i}`} />
          ) : (
            <button
              key={d.getTime()}
              type="button"
              disabled={d.getTime() < today.getTime()}
              onClick={() => onPick(d)}
              className={`aspect-square rounded-xl text-sm font-medium transition disabled:opacity-25 ${
                sameDay(d, selected)
                  ? "bg-white text-ink"
                  : `${GLASS} text-white/80`
              }`}
            >
              {d.getDate()}
            </button>
          ),
        )}
      </div>
    </Popup>
  );
}

function TimePopup({
  slots,
  minutes,
  activeLabel,
  onPick,
  onClose,
}: {
  slots: Slot[];
  minutes: number;
  activeLabel: string | null;
  onPick: (s: Slot) => void;
  onClose: () => void;
}) {
  const available = slots.filter((s) => s.is_free).length;

  return (
    <Popup title="Select a time slot" onClose={onClose}>
      <p className="mb-3 text-xs text-white/50">
        {available} available on this day
      </p>
      <div className="grid grid-cols-2 gap-2">
        {slots.map((s) => (
          <SlotChip
            key={s.starts_at}
            label={rangeLabel(s.label, minutes)}
            active={activeLabel === s.label}
            disabled={!s.is_free}
            onClick={() => onPick(s)}
            className="w-full text-center"
          />
        ))}
      </div>
    </Popup>
  );
}

export default function BookingPanel({
  mode,
  catalog,
  courtId,
  packageCode,
  onConfirm,
}: {
  mode: FlowMode;
  catalog: Catalog;
  courtId: string;
  packageCode: string;
  onConfirm: (booking: BookingDetails) => void;
}) {
  const [today] = useState(() => startOfDay(new Date()));
  const [step, setStep] = useState<1 | 2>(1);
  const [duration, setDuration] = useState<Duration>(60);
  const [selected, setSelected] = useState(today);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [reload, setReload] = useState(0);
  const [popup, setPopup] = useState<null | "date" | "time">(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCourt = mode === "court";
  const court =
    catalog.courts.find((c) => c.id === courtId) ?? catalog.courts[0];
  const pkg =
    catalog.packages.find((p) => p.code === packageCode) ?? catalog.packages[0];
  const coach = catalog.coaches[0];

  const resourceId = isCourt ? court?.id : coach?.id;
  const minutes = isCourt ? duration : (pkg?.duration_min ?? 60);
  const price = isCourt
    ? (court?.prices.find(
        (p) => p.booking_type === "court" && p.duration_min === duration,
      )?.price ?? 0)
    : (pkg?.price ?? 0);
  const title = isCourt
    ? court
      ? `${court.name} · ${court.code}`
      : ""
    : (pkg?.label ?? "");
  const dayKey = isoDay(selected);

  // Availability: one database call per court or coach, day, and duration
  useEffect(() => {
    if (!resourceId) return;
    let alive = true;
    setSlot(null);
    setSlots(null);

    supabase
      .rpc("get_free_slots", {
        p_court_id: isCourt ? resourceId : null,
        p_coach_id: isCourt ? null : resourceId,
        p_day: dayKey,
        p_duration_min: minutes,
      })
      .then(({ data, error: err }) => {
        if (!alive) return;
        if (err) {
          setError("Could not load times. Please try again.");
          setSlots([]);
          return;
        }
        setSlots((data ?? []) as Slot[]);
      });

    return () => {
      alive = false;
    };
  }, [resourceId, isCourt, dayKey, minutes, reload]);

  if (!resourceId) {
    return (
      <p className="px-5 py-10 text-center text-sm text-white/50">
        Booking is not available right now.
      </p>
    );
  }

  const strip = Array.from({ length: STRIP_DAYS }, (_, i) => addDays(today, i));
  const freeCount = slots?.filter((s) => s.is_free).length ?? 0;
  const timeLabel = slot ? rangeLabel(slot.label, minutes) : "";
  const dateLabel = selected.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const canBook =
    !!slot && name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 7;

  const submit = async () => {
    if (!slot || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courtId: isCourt ? resourceId : null,
          coachId: isCourt ? null : resourceId,
          packageCode: isCourt ? null : (pkg?.code ?? null),
          bookingType: isCourt ? "court" : "coach",
          startsAt: slot.starts_at,
          durationMin: minutes,
          fullName: name.trim(),
          phone: phone.trim(),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        const code: string = json.error ?? "";
        setError(ERRORS[code] ?? "Something went wrong. Please try again.");
        if (code === "slot_taken") {
          // Someone else took it. Go back and reload the times.
          setStep(1);
          setReload((r) => r + 1);
        }
        return;
      }

      const b = json.booking;
      onConfirm({
        id: b.reference,
        court: title,
        date: new Date(slot.starts_at),
        time: `${slot.label} – ${beirutTime(b.ends_at)}`,
        name: name.trim(),
        phone: phone.trim(),
        kind: isCourt ? "court" : "coach",
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
      <div>
        <p className="text-[11px] text-white/50">Price</p>
        <p className="text-lg font-semibold">
          {CLUB.currency}
          {price}
        </p>
      </div>

      {step === 1 ? (
        <button
          type="button"
          disabled={!slot}
          onClick={() => setStep(2)}
          className={PRIMARY_BTN}
        >
          Continue
        </button>
      ) : (
        <button
          type="button"
          disabled={!canBook || submitting}
          onClick={submit}
          className={PRIMARY_BTN}
        >
          {submitting ? "Booking…" : "Book Now"}
        </button>
      )}
    </div>
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="no-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pt-2 pb-4">
        {step === 1 ? (
          <>
            {isCourt && (
              <div className="grid grid-cols-3 gap-2">
                {COURT_DURATIONS.map((d) => {
                  const p = court?.prices.find(
                    (x) =>
                      x.booking_type === "court" &&
                      x.duration_min === d.minutes,
                  )?.price;
                  return (
                    <button
                      key={d.minutes}
                      type="button"
                      onClick={() => setDuration(d.minutes)}
                      className={`rounded-xl py-2 text-center transition ${
                        duration === d.minutes
                          ? GLASS_ACTIVE
                          : `${GLASS} text-white/60`
                      }`}
                    >
                      <span className="block text-[11px] font-medium">
                        {d.label}
                      </span>
                      <span className="block text-[10px] text-white/55">
                        {CLUB.currency}
                        {p ?? "–"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              <SectionHeader
                icon={CalendarDays}
                label="Select a booking date"
                ariaLabel="Open calendar"
                onOpen={() => setPopup("date")}
              />
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5">
                {strip.map((d) => {
                  const active = sameDay(d, selected);
                  return (
                    <button
                      key={d.getTime()}
                      type="button"
                      onClick={() => setSelected(d)}
                      className={`flex w-[64px] shrink-0 flex-col items-center rounded-2xl py-2.5 transition ${
                        active ? GLASS_ACTIVE : `${GLASS} text-white/50`
                      }`}
                    >
                      <span className="text-lg leading-none font-semibold">
                        {d.getDate()}
                      </span>
                      <span className="mt-1 text-[11px]">
                        {d.toLocaleDateString("en-US", { weekday: "short" })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <SectionHeader
                icon={Clock}
                label="Select a time slot"
                ariaLabel="Show all time slots"
                onOpen={() => setPopup("time")}
              />
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-0.5">
                {slots === null &&
                  [0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      className={`h-9 w-28 shrink-0 animate-pulse rounded-xl ${GLASS}`}
                    />
                  ))}
                {slots !== null && slots.length === 0 && (
                  <p className="px-1 text-xs text-white/50">
                    No times available on this day.
                  </p>
                )}
                {slots?.map((s) => (
                  <SlotChip
                    key={s.starts_at}
                    label={rangeLabel(s.label, minutes)}
                    active={slot?.starts_at === s.starts_at}
                    disabled={!s.is_free}
                    onClick={() => setSlot(s)}
                    className="shrink-0"
                  />
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-white"
            >
              <ArrowLeft className="size-4" />
              Back
            </button>

            <div className={`rounded-2xl p-4 ${GLASS}`}>
              <p className="text-sm font-semibold">{title}</p>
              <p className="mt-1 text-xs text-white/55">
                {dateLabel} · {timeLabel}
              </p>
            </div>

            <div>
              <p className="mb-2.5 text-sm font-medium">Your details</p>
              <div className="space-y-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  autoComplete="name"
                  className={INPUT}
                />
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  autoComplete="tel"
                  className={INPUT}
                />
              </div>
            </div>
          </>
        )}

        {error && <p className="text-xs text-red-300">{error}</p>}
      </div>

      {footer}

      <AnimatePresence>
        {popup === "date" && (
          <CalendarPopup
            key="date-popup"
            today={today}
            selected={selected}
            onPick={(d) => {
              setSelected(d);
              setPopup(null);
            }}
            onClose={() => setPopup(null)}
          />
        )}
        {popup === "time" && slots && (
          <TimePopup
            key="time-popup"
            slots={slots}
            minutes={minutes}
            activeLabel={slot?.label ?? null}
            onPick={(s) => {
              setSlot(s);
              setPopup(null);
            }}
            onClose={() => setPopup(null)}
          />
        )}
      </AnimatePresence>

      {/* freeCount is shown in the time popup; kept here so the count stays in sync */}
      <span className="hidden">{freeCount}</span>
    </div>
  );
}
