"use client";

import { useState, type ReactNode } from "react";
import { Check, Save } from "lucide-react";

type Settings = {
  clubName: string;
  location: string;
  phone: string;
  email: string;
  opens: string;
  closes: string;
  pricePerHour: number;
  privatePricePerHour: number;
  currency: string;
  depositPercent: number;
  cancelHours: number;
  maxDaysAhead: number;
  autoConfirm: boolean;
  requireDeposit: boolean;
};

const DEFAULTS: Settings = {
  clubName: "B.Padel",
  location: "Batroun, next to Sushi Cravings",
  phone: "+961 70 000 000",
  email: "hello@bpadel.com",
  opens: "10:00",
  closes: "22:00",
  pricePerHour: 299,
  privatePricePerHour: 350,
  currency: "USD",
  depositPercent: 50,
  cancelHours: 24,
  maxDaysAhead: 14,
  autoConfirm: true,
  requireDeposit: true,
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white focus:border-lime focus:outline-none";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-surface p-5 md:p-6">
      <h2 className="text-sm font-bold">{title}</h2>
      <p className="mt-1 text-xs text-white/50">{description}</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`block space-y-1.5 ${full ? "md:col-span-2" : ""}`}>
      <span className="text-xs font-medium text-white/60">{label}</span>
      {children}
    </label>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 md:col-span-2">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-0.5 text-xs text-white/50">{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-lime" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-0.5 size-5 rounded-full bg-ink transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsForm() {
  const [form, setForm] = useState<Settings>(DEFAULTS);
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // Replace with a Supabase update in Step 2.
    setSaved(true);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-4">
      <Section
        title="Club information"
        description="Shown to players on the welcome page and in confirmations."
      >
        <Field label="Club name">
          <input
            className={inputClass}
            value={form.clubName}
            onChange={(e) => update("clubName", e.target.value)}
          />
        </Field>
        <Field label="Phone">
          <input
            type="tel"
            className={inputClass}
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </Field>
        <Field label="Location" full>
          <input
            className={inputClass}
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
          />
        </Field>
        <Field label="Email" full>
          <input
            type="email"
            className={inputClass}
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </Field>
      </Section>

      <Section
        title="Opening hours"
        description="Players can only book slots inside these hours."
      >
        <Field label="Opens">
          <input
            type="time"
            className={inputClass}
            value={form.opens}
            onChange={(e) => update("opens", e.target.value)}
          />
        </Field>
        <Field label="Closes">
          <input
            type="time"
            className={inputClass}
            value={form.closes}
            onChange={(e) => update("closes", e.target.value)}
          />
        </Field>
      </Section>

      <Section
        title="Pricing"
        description="Price per hour. Bookings scale by the chosen duration."
      >
        <Field label="Court (per hour)">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.pricePerHour}
            onChange={(e) => update("pricePerHour", Number(e.target.value))}
          />
        </Field>
        <Field label="Private session (per hour)">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.privatePricePerHour}
            onChange={(e) =>
              update("privatePricePerHour", Number(e.target.value))
            }
          />
        </Field>
        <Field label="Currency">
          <input
            className={inputClass}
            value={form.currency}
            onChange={(e) => update("currency", e.target.value)}
          />
        </Field>
      </Section>

      <Section
        title="Booking rules"
        description="How far ahead players can book and what they pay upfront."
      >
        <Field label="Deposit (%)">
          <input
            type="number"
            min={0}
            max={100}
            className={inputClass}
            value={form.depositPercent}
            onChange={(e) => update("depositPercent", Number(e.target.value))}
          />
        </Field>
        <Field label="Free cancellation until (hours before)">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={form.cancelHours}
            onChange={(e) => update("cancelHours", Number(e.target.value))}
          />
        </Field>
        <Field label="Days ahead players can book">
          <input
            type="number"
            min={1}
            max={60}
            className={inputClass}
            value={form.maxDaysAhead}
            onChange={(e) => update("maxDaysAhead", Number(e.target.value))}
          />
        </Field>
        <Toggle
          label="Auto-confirm bookings"
          hint="Confirm instantly when a player books, without manual review."
          checked={form.autoConfirm}
          onChange={(v) => update("autoConfirm", v)}
        />
        <Toggle
          label="Require deposit"
          hint="Players pay the deposit at the time of booking."
          checked={form.requireDeposit}
          onChange={(v) => update("requireDeposit", v)}
        />
      </Section>

      <div className="sticky bottom-20 flex items-center justify-end gap-3 lg:bottom-4">
        {saved && (
          <span className="flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1.5 text-xs font-semibold text-lime">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-lime px-6 py-3 text-sm font-bold text-ink shadow-lg transition hover:scale-[1.02] active:scale-95"
        >
          <Save className="size-4" />
          Save changes
        </button>
      </div>
    </form>
  );
}
