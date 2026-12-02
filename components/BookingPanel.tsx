"use client";

import { useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Timer,
  User,
  type LucideIcon,
} from "lucide-react";

// Placeholders. Move these to the database in a later step.
const COURTS = ["Centre Court · C1", "Grand Ace · C2", "Rally Court · C3"];
const DURATIONS = [60, 90, 120] as const;
type Duration = (typeof DURATIONS)[number];
const PRICE_PER_HOUR = 299;
const OPEN_HOUR = 8;
const CLOSE_HOUR = 23;
const SLOT_STEP_MIN = 30;
const STRIP_DAYS = 14;
const MAX_MONTHS_AHEAD = 3;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type BookingDetails = {
  id: string;
  court: string;
  date: Date;
  time: string;
  name: string;
  phone: string;
};

const pad = (n: number) => String(n).padStart(2, "0");
const toTime = (mins: number) =>
  `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
const addMonths = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth() + n, 1);
const sameDay = (a: Date, b: Date) => a.getTime() === b.getTime();

// Start times that still fit the full duration before closing.
function buildSlots(duration: number): string[] {
  const slots: string[] = [];
  for (
    let m = OPEN_HOUR * 60;
    m + duration <= CLOSE_HOUR * 60;
    m += SLOT_STEP_MIN
  ) {
    slots.push(toTime(m));
  }
  return slots;
}

function formatRange(start: string, duration: number) {
  const [h, m] = start.split(":").map(Number);
  return `${start} – ${toTime(h * 60 + m + duration)}`;
}

function SectionTitle({
  icon: Icon,
  label,
  open,
  onToggle,
  ariaLabel,
}: {
  icon: LucideIcon;
  label: string;
  open: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-lime" />
        {label}
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        className="grid size-8 place-items-center rounded-full border border-white/15 bg-white/5 transition hover:border-lime hover:text-lime"
      >
        <ChevronRight
          className={`size-4 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
        />
      </button>
    </div>
  );
}

export default function BookingPanel({
  onConfirm,
}: {
  onConfirm: (booking: BookingDetails) => void;
}) {
  // Computed once when the modal opens, so this runs only on the client.
  const [today] = useState(() => startOfDay(new Date()));
  const [stripStart, setStripStart] = useState(today);
  const [selected, setSelected] = useState(today);
  const [calMonth, setCalMonth] = useState(() => monthStart(today));
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [court, setCourt] = useState(0);
  const [duration, setDuration] = useState<Duration>(60);
  const [slot, setSlot] = useState<string | null>(null);
  const [slotsOpen, setSlotsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const canBook =
    slot !== null &&
    name.trim().length >= 2 &&
    phone.replace(/\D/g, "").length >= 7;
  const strip = Array.from({ length: STRIP_DAYS }, (_, i) =>
    addDays(stripStart, i),
  );
  const slots = buildSlots(duration);
  const price = ((PRICE_PER_HOUR * duration) / 60).toFixed(2);

  // Calendar grid for the visible month, Monday first.
  const daysInMonth = new Date(
    calMonth.getFullYear(),
    calMonth.getMonth() + 1,
    0,
  ).getDate();
  const offset = (calMonth.getDay() + 6) % 7;
  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, i) => new Date(calMonth.getFullYear(), calMonth.getMonth(), i + 1),
    ),
  ];
  const canPrev = calMonth.getTime() > monthStart(today).getTime();
  const canNext =
    calMonth.getTime() < addMonths(today, MAX_MONTHS_AHEAD).getTime();
  const monthLabel = calMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const pickFromCalendar = (d: Date) => {
    setSelected(d);
    setStripStart(d);
    setCalendarOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Court */}
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
        {COURTS.map((name, i) => (
          <button
            key={name}
            type="button"
            onClick={() => setCourt(i)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              court === i
                ? "bg-lime text-ink"
                : "border border-white/15 bg-white/5 text-white/80 hover:border-lime/60"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Duration */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <Timer className="size-4 text-lime" />
          Select duration
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DURATIONS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDuration(d);
                setSlot(null);
              }}
              className={`rounded-xl py-2.5 text-sm font-bold transition ${
                duration === d
                  ? "bg-lime text-ink"
                  : "border border-white/10 bg-white/5 text-white/85 hover:border-lime/60"
              }`}
            >
              {d} min
            </button>
          ))}
        </div>
      </div>

      {/* Date */}
      <div>
        <SectionTitle
          icon={CalendarDays}
          label="Select a booking date"
          open={calendarOpen}
          onToggle={() => setCalendarOpen((o) => !o)}
          ariaLabel="Open calendar"
        />

        {calendarOpen ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                aria-label="Previous month"
                disabled={!canPrev}
                onClick={() => setCalMonth(addMonths(calMonth, -1))}
                className="grid size-8 place-items-center rounded-full border border-white/15 transition hover:border-lime hover:text-lime disabled:opacity-30"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="text-sm font-bold">{monthLabel}</span>
              <button
                type="button"
                aria-label="Next month"
                disabled={!canNext}
                onClick={() => setCalMonth(addMonths(calMonth, 1))}
                className="grid size-8 place-items-center rounded-full border border-white/15 transition hover:border-lime hover:text-lime disabled:opacity-30"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] uppercase tracking-wider text-white/50">
              {WEEKDAYS.map((w) => (
                <span key={w} className="py-1">
                  {w}
                </span>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-1">
              {cells.map((d, i) =>
                d === null ? (
                  <span key={`empty-${i}`} />
                ) : (
                  <button
                    key={d.getTime()}
                    type="button"
                    disabled={d.getTime() < today.getTime()}
                    onClick={() => pickFromCalendar(d)}
                    className={`aspect-square rounded-lg text-sm font-semibold transition disabled:opacity-25 ${
                      sameDay(d, selected)
                        ? "bg-lime text-ink"
                        : "hover:bg-white/10"
                    }`}
                  >
                    {d.getDate()}
                  </button>
                ),
              )}
            </div>
          </div>
        ) : (
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            {strip.map((d) => {
              const active = sameDay(d, selected);
              return (
                <button
                  key={d.getTime()}
                  type="button"
                  onClick={() => setSelected(d)}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-2xl py-3 transition ${
                    active
                      ? "bg-lime text-ink"
                      : "border border-white/10 bg-white/5 text-white hover:border-lime/60"
                  }`}
                >
                  <span className="text-xs font-medium opacity-80">
                    {d.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span className="mt-1 text-xl font-bold">{d.getDate()}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Time slot */}
      <div>
        <SectionTitle
          icon={Clock}
          label="Select a time slot"
          open={slotsOpen}
          onToggle={() => setSlotsOpen((o) => !o)}
          ariaLabel="Show all time slots"
        />

        {slotsOpen ? (
          <div className="no-scrollbar grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pb-1">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSlot(s);
                  setSlotsOpen(false);
                }}
                className={`rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  slot === s
                    ? "bg-lime text-ink"
                    : "border border-white/10 bg-white/5 text-white/85 hover:border-lime/60"
                }`}
              >
                {formatRange(s, duration)}
              </button>
            ))}
          </div>
        ) : (
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSlot(s)}
                className={`shrink-0 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                  slot === s
                    ? "bg-lime text-ink"
                    : "border border-white/10 bg-white/5 text-white/85 hover:border-lime/60"
                }`}
              >
                {formatRange(s, duration)}
              </button>
            ))}
          </div>
        )}
      </div>
      {/* Player details */}
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <User className="size-4 text-lime" />
          Your details
        </div>
        <div className="space-y-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            autoComplete="name"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-lime focus:outline-none sm:text-sm"
          />
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number"
            autoComplete="tel"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-lime focus:outline-none sm:text-sm"
          />
        </div>
      </div>
      {/* Price + CTA */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-white/50">
            Price
          </p>
          <p className="text-lg font-bold">${price}</p>
        </div>
        <button
          type="button"
          disabled={!canBook}
          onClick={() => {
            if (!slot) return;
            onConfirm({
              id: `TCB-${Math.floor(10000 + Math.random() * 90000)}`,
              court: COURTS[court],
              date: selected,
              time: formatRange(slot, duration),
              name: name.trim(),
              phone: phone.trim(),
            });
          }}
          className="rounded-xl bg-lime px-8 py-3 text-sm font-bold text-ink transition hover:scale-[1.02] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Book Now
        </button>
      </div>

      <p className="text-center text-[11px] leading-relaxed text-white/45">
        Deposit and cancellation terms will be shown here before confirming.
      </p>
    </div>
  );
}
