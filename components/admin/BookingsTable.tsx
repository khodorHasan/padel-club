"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import type { Booking, BookingStatus } from "@/lib/admin-data";

type Filter = "all" | BookingStatus;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "pending", label: "Pending" },
  { value: "cancelled", label: "Cancelled" },
];

const statusStyle: Record<BookingStatus, string> = {
  confirmed: "bg-lime/15 text-lime",
  pending: "bg-amber-400/15 text-amber-300",
  cancelled: "bg-red-500/15 text-red-400",
};

export default function BookingsTable({ bookings }: { bookings: Booking[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible =
    filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <section className="rounded-2xl border border-white/10 bg-surface">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold">Recent bookings</h2>
          <p className="mt-1 text-xs text-white/50">
            {visible.length} of {bookings.length} shown
          </p>
        </div>

        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === f.value
                  ? "bg-lime text-ink"
                  : "border border-white/15 bg-white/5 text-white/75 hover:border-lime/60"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar overflow-x-auto border-t border-white/10">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-white/45">
            <tr>
              <th className="px-5 py-3 font-semibold">Reference</th>
              <th className="px-5 py-3 font-semibold">Player</th>
              <th className="px-5 py-3 font-semibold">Court</th>
              <th className="px-5 py-3 font-semibold">Date and time</th>
              <th className="px-5 py-3 font-semibold">Type</th>
              <th className="px-5 py-3 font-semibold">Amount</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {visible.map((b) => (
              <tr key={b.id} className="transition hover:bg-white/5">
                <td className="px-5 py-4 font-mono text-xs text-white/70">
                  {b.id}
                </td>
                <td className="px-5 py-4">
                  <p className="font-semibold">{b.player}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/45">
                    <Phone className="size-3" />
                    {b.phone}
                  </p>
                </td>
                <td className="px-5 py-4 text-white/80">{b.court}</td>
                <td className="px-5 py-4">
                  <p className="text-white/90">{b.date}</p>
                  <p className="mt-0.5 text-[11px] text-white/45">{b.time}</p>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      b.type === "Private"
                        ? "bg-brand-blue/30 text-white"
                        : "bg-white/10 text-white/80"
                    }`}
                  >
                    {b.type}
                  </span>
                </td>
                <td className="px-5 py-4 font-semibold">
                  ${b.amount.toFixed(2)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${statusStyle[b.status]}`}
                  >
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}

            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-10 text-center text-sm text-white/50"
                >
                  No bookings in this category.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
