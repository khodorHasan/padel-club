"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Clock,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { COURTS, CLUB, DURATIONS, type Duration } from "@/lib/club";

export type BookingDetails = {
  id: string;
  court: string;
  date: Date;
  time: string;
  name: string;
  phone: string;
};

const DAYS = 28;
const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const pad = (n: number) => String(n).padStart(2, "0");
const toTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => a.getTime() === b.getTime();

function buildSlots(duration: number): string[] {
  const slots: string[] = [];
  for (
    let m = CLUB.opensHour * 60;
    m + duration <= CLUB.closesHour * 60;
    m += 30
  ) {
    slots.push(toTime(m));
  }
  return slots;
}

function rangeLabel(start: string, duration: number) {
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
      <div className="flex items-center gap-2 text-sm font-medium">
        <Icon className="size-4 text-white/70" />
        {label}
      </div>
      <button
        type="button"
        onClick={onToggle}
        aria-label={ariaLabel}
        aria-expanded={open}
        className="grid size-8 place-items-center rounded-full border border-white/15 transition hover:border-white/50"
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
  const [today] = useState(() => startOfDay(new Date()));
  const days = Array.from({ length: DAYS }, (_, i) => addDays(today, i));

  const [step, setStep] = useState<1 | 2>(1);
  const [court, setCourt] = useState(0);
  const [duration, setDuration] = useState<Duration>(60);
  const [selected, setSelected] = useState(today);
  const [calOpen, setCalOpen] = useState(false);
  const [slot, setSlot] = useState<string | null>(null);
  const [slotsOpen, setSlotsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const slots = buildSlots(duration);
  const price = DURATIONS.find((d) => d.minutes === duration)!.price;
  const courtInfo = COURTS[court];
  const courtLabel = `${courtInfo.name} · ${courtInfo.code}`;
  const dateLabel = selected.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const timeLabel = slot ? rangeLabel(slot, duration) : "";

  const canBook =
    slot !== null &&
    name.trim().length >= 2 &&
    phone.replace(/\D/g, "").length >= 7;

  // Step 2: details, shown only after court, date and time are chosen
  if (step === 2) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setStep(1)}
          className="inline-flex items-center gap-2 text-xs text-white/60 transition hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-semibold">{courtLabel}</p>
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
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none sm:text-sm"
            />
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              autoComplete="tel"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        <PriceRow
          price={price}
          button={
            <button
              type="button"
              disabled={!canBook}
              onClick={() =>
                onConfirm({
                  id: `TCB-${Math.floor(10000 + Math.random() * 90000)}`,
                  court: courtLabel,
                  date: selected,
                  time: timeLabel,
                  name: name.trim(),
                  phone: phone.trim(),
                })
              }
              className="rounded-full bg-brand-blue px-8 py-3 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Book Now
            </button>
          }
        />

        <Deposit />
      </div>
    );
  }

  // Step 1: court, duration, date, time
  return (
    <div className="space-y-6">
      {/* Courts */}
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
        {COURTS.map((c, i) => (
          <button
            key={c.code}
            type="button"
            onClick={() => setCourt(i)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              court === i
                ? "bg-brand-blue text-white"
                : "border border-white/15 bg-white/5 text-white/70 hover:border-white/40"
            }`}
          >
            {c.name} · {c.code}
          </button>
        ))}
      </div>

      {/* Duration */}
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
              className={`rounded-xl py-2.5 text-center transition ${
                duration === d.minutes
                  ? "border border-white/60 bg-white/15 text-white"
                  : "border border-white/10 bg-white/5 text-white/55 hover:border-white/30"
              }`}
            >
              <span className="block text-xs font-medium">{d.label}</span>
              <span className="mt-0.5 block text-[11px] text-white/50">
                {CLUB.currency}
                {d.price}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Date */}
      <div>
        <SectionTitle
          icon={CalendarDays}
          label="Select a booking date"
          open={calOpen}
          onToggle={() => setCalOpen((o) => !o)}
          ariaLabel="Open calendar"
        />

        {calOpen ? (
          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS_SHORT.map((w) => (
              <span
                key={w}
                className="pb-1 text-center text-[10px] uppercase tracking-wider text-white/40"
              >
                {w[0]}
              </span>
            ))}
            {days.map((d) => {
              const active = sameDay(d, selected);
              return (
                <button
                  key={d.getTime()}
                  type="button"
                  onClick={() => {
                    setSelected(d);
                    setCalOpen(false);
                  }}
                  className={`aspect-square rounded-xl text-sm font-medium transition ${
                    active
                      ? "bg-white text-ink"
                      : "border border-white/10 bg-white/5 text-white/70 hover:border-white/30"
                  }`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 py-1">
            {days.map((d) => {
              const active = sameDay(d, selected);
              return (
                <button
                  key={d.getTime()}
                  type="button"
                  onClick={() => setSelected(d)}
                  className={`flex w-[72px] shrink-0 flex-col items-center rounded-2xl py-3.5 transition ${
                    active
                      ? "border border-white/50 bg-white/15 text-white"
                      : "border border-white/10 bg-white/5 text-white/45 hover:border-white/25"
                  }`}
                >
                  <span className="text-2xl font-semibold leading-none">
                    {d.getDate()}
                  </span>
                  <span className="mt-1.5 text-xs">
                    {d.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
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
          <div className="no-scrollbar grid max-h-56 grid-cols-2 gap-2 overflow-y-auto">
            {slots.map((s) => (
              <SlotChip
                key={s}
                label={rangeLabel(s, duration)}
                active={slot === s}
                onClick={() => {
                  setSlot(s);
                  setSlotsOpen(false);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
            {slots.map((s) => (
              <SlotChip
                key={s}
                label={rangeLabel(s, duration)}
                active={slot === s}
                onClick={() => setSlot(s)}
              />
            ))}
          </div>
        )}
      </div>

      <PriceRow
        price={price}
        button={
          <button
            type="button"
            disabled={!slot}
            onClick={() => setStep(2)}
            className="rounded-full bg-brand-blue px-8 py-3 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continue
          </button>
        }
      />

      <Deposit />
    </div>
  );
}

function SlotChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-xl px-4 py-3 text-xs font-medium transition ${
        active
          ? "border border-white/60 bg-white/15 text-white"
          : "border border-white/10 bg-white/5 text-white/55 hover:border-white/30"
      }`}
    >
      {label}
    </button>
  );
}

function PriceRow({
  price,
  button,
}: {
  price: number;
  button: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-[11px] text-white/45">Price</p>
        <p className="text-xl font-semibold">
          {CLUB.currency}
          {price}
        </p>
      </div>
      {button}
    </div>
  );
}

function Deposit() {
  return (
    <p className="text-center text-[11px] leading-relaxed text-white/40">
      By confirming the reservation, a deposit of {CLUB.depositPercent}% of the
      amount due will be collected. The remainder is paid at the club.
    </p>
  );
}