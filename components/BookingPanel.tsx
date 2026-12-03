"use client";

import { useState, type ReactNode } from "react";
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
import { CLUB, COACHING, COURTS, DURATIONS, type Duration } from "@/lib/club";

export type BookingDetails = {
  id: string;
  court: string;
  date: Date;
  time: string;
  name: string;
  phone: string;
};

export type FlowMode = "court" | "coach";

const STRIP_DAYS = 14;
const COACH_SLOT_MIN = 60;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const GLASS = "border border-white/15 bg-white/10 backdrop-blur-md";
const GLASS_ACTIVE = "border border-white/60 bg-white/25 backdrop-blur-md text-white";
const PRIMARY_BTN =
  "min-w-[150px] rounded-full bg-brand-blue px-8 py-3.5 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";
const INPUT = `${GLASS} w-full rounded-xl px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-white/50 focus:outline-none sm:text-sm`;

const pad = (n: number) => String(n).padStart(2, "0");
const toTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => a.getTime() === b.getTime();
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

function buildSlots(minutes: number): string[] {
  const out: string[] = [];
  for (
    let m = CLUB.opensHour * 60;
    m + minutes <= CLUB.closesHour * 60;
    m += 30
  ) {
    out.push(toTime(m));
  }
  return out;
}

function rangeLabel(start: string, minutes: number) {
  const [h, m] = start.split(":").map(Number);
  return `${start} – ${toTime(h * 60 + m + minutes)}`;
}

// Demo availability until Supabase is connected. Deterministic, so a slot keeps the same status.
function isBooked(key: string) {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h) % 3 === 0;
}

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
      className={`rounded-xl px-4 py-3 text-xs font-medium transition disabled:cursor-not-allowed ${className} ${
        disabled
          ? "border border-white/5 bg-white/[0.03] text-white/25 line-through"
          : active
            ? GLASS_ACTIVE
            : `${GLASS} text-white/80 hover:border-white/40`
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
      className="mb-3 flex w-full items-center justify-between text-sm font-medium"
    >
      <span className="flex items-center gap-3">
        <span className={`grid size-9 place-items-center rounded-full ${GLASS}`}>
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
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="absolute inset-0 z-20 flex flex-col bg-ink"
    >
      <div className="flex shrink-0 items-center justify-between px-5 pt-5 pb-4">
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
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-6">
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
                sameDay(d, selected) ? "bg-white text-ink" : `${GLASS} text-white/80`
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
  isFree,
  active,
  onPick,
  onClose,
}: {
  slots: string[];
  minutes: number;
  isFree: (s: string) => boolean;
  active: string | null;
  onPick: (s: string) => void;
  onClose: () => void;
}) {
  const available = slots.filter(isFree).length;

  return (
    <Popup title="Select a time slot" onClose={onClose}>
      <p className="mb-4 text-xs text-white/50">
        {available} available on this day
      </p>
      <div className="grid grid-cols-2 gap-2">
        {slots.map((s) => (
          <SlotChip
            key={s}
            label={rangeLabel(s, minutes)}
            active={active === s}
            disabled={!isFree(s)}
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
  onConfirm,
}: {
  mode: FlowMode;
  onConfirm: (booking: BookingDetails) => void;
}) {
  const [today] = useState(() => startOfDay(new Date()));
  const [step, setStep] = useState<1 | 2>(1);
  const [courtIdx, setCourtIdx] = useState(0);
  const [duration, setDuration] = useState<Duration>(60);
  const [coachIdx, setCoachIdx] = useState(0);
  const [selected, setSelected] = useState(today);
  const [slot, setSlot] = useState<string | null>(null);
  const [popup, setPopup] = useState<null | "date" | "time">(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const isCourt = mode === "court";
  const court = COURTS[courtIdx];
  const minutes = isCourt ? duration : COACH_SLOT_MIN;
  const resource = isCourt ? court.code : `COACH-${coachIdx}`;
  const price = isCourt
    ? DURATIONS.find((d) => d.minutes === duration)!.price
    : COACHING[coachIdx].price;
  const title = isCourt
    ? `${court.name} · ${court.code}`
    : COACHING[coachIdx].label;

  const slots = buildSlots(minutes);
  const isFree = (s: string) => !isBooked(`${resource}|${dayKey(selected)}|${s}`);
  const strip = Array.from({ length: STRIP_DAYS }, (_, i) => addDays(today, i));
  const dateLabel = selected.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const timeLabel = slot ? rangeLabel(slot, minutes) : "";
  const canBook =
    slot !== null && name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 7;

  // A new date, court, coach, or duration can make the chosen slot unavailable, so clear it.
  const pickDate = (d: Date) => {
    setSelected(d);
    setSlot(null);
  };

  const footer = (
    <div className="shrink-0 border-t border-white/10 bg-ink px-5 pt-4 pb-[max(env(safe-area-inset-bottom),1.25rem)]">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] text-white/45">Price</p>
          <p className="text-xl font-semibold">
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
            disabled={!canBook}
            onClick={() =>
              onConfirm({
                id: `TCB-${Math.floor(10000 + Math.random() * 90000)}`,
                court: title,
                date: selected,
                time: timeLabel,
                name: name.trim(),
                phone: phone.trim(),
              })
            }
            className={PRIMARY_BTN}
          >
            Book Now
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="no-scrollbar min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pt-4 pb-5">
        {step === 1 ? (
          <>
            {isCourt ? (
              <>
                <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
                  {COURTS.map((c, i) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCourtIdx(i);
                        setSlot(null);
                      }}
                      className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                        courtIdx === i ? "bg-brand-blue text-white" : `${GLASS} text-white/80`
                      }`}
                    >
                      {c.name} · {c.code}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="mb-3 flex items-center gap-2 text-sm font-medium">
                    <Timer className="size-4 text-white/70" />
                    Duration
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {DURATIONS.map((d) => (
                      <button
                        key={d.minutes}
                        type="button"
                        onClick={() => {
                          setDuration(d.minutes);
                          setSlot(null);
                        }}
                        className={`rounded-2xl py-3 text-center transition ${
                          duration === d.minutes ? GLASS_ACTIVE : `${GLASS} text-white/60`
                        }`}
                      >
                        <span className="block text-xs font-medium">{d.label}</span>
                        <span className="mt-0.5 block text-[11px] text-white/55">
                          {CLUB.currency}
                          {d.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                {COACHING.map((c, i) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => {
                      setCoachIdx(i);
                      setSlot(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl p-4 text-left transition ${
                      coachIdx === i ? GLASS_ACTIVE : GLASS
                    }`}
                  >
                    <span>
                      <span className="block text-sm font-medium">{c.label}</span>
                      <span className="mt-0.5 block text-xs text-white/55">{c.unit}</span>
                    </span>
                    <span className="text-lg font-semibold">
                      {CLUB.currency}
                      {c.price}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div>
              <SectionHeader
                icon={CalendarDays}
                label="Select a booking date"
                ariaLabel="Open calendar"
                onOpen={() => setPopup("date")}
              />
              <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 py-1">
                {strip.map((d) => {
                  const active = sameDay(d, selected);
                  return (
                    <button
                      key={d.getTime()}
                      type="button"
                      onClick={() => pickDate(d)}
                      className={`flex w-[68px] shrink-0 flex-col items-center rounded-2xl py-3 transition ${
                        active ? GLASS_ACTIVE : `${GLASS} text-white/50`
                      }`}
                    >
                      <span className="text-xl font-semibold leading-none">
                        {d.getDate()}
                      </span>
                      <span className="mt-1.5 text-[11px]">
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
              <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
                {slots.map((s) => (
                  <SlotChip
                    key={s}
                    label={rangeLabel(s, minutes)}
                    active={slot === s}
                    disabled={!isFree(s)}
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
              <p className="mb-3 text-sm font-medium">Your details</p>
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
      </div>

      {footer}

      <AnimatePresence>
        {popup === "date" && (
          <CalendarPopup
            key="date-popup"
            today={today}
            selected={selected}
            onPick={(d) => {
              pickDate(d);
              setPopup(null);
            }}
            onClose={() => setPopup(null)}
          />
        )}
        {popup === "time" && (
          <TimePopup
            key="time-popup"
            slots={slots}
            minutes={minutes}
            isFree={isFree}
            active={slot}
            onPick={(s) => {
              setSlot(s);
              setPopup(null);
            }}
            onClose={() => setPopup(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}