"use client";

import { useMemo, useState } from "react";
import { Phone, Search } from "lucide-react";

export type CustomerRow = {
  name: string;
  phone: string;
  bookings: number;
  privateSessions: number;
  spent: number;
  lastBooking: string;
};

export default function CustomersList({
  customers,
}: {
  customers: CustomerRow[];
}) {
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.replace(/\s/g, "").includes(q.replace(/\s/g, "")),
    );
  }, [customers, query]);

  const repeat = customers.filter((c) => c.bookings > 1).length;
  const revenue = customers.reduce((sum, c) => sum + c.spent, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-white/10 bg-surface p-4">
          <p className="text-xs text-white/55">Players</p>
          <p className="mt-2 text-xl font-bold">{customers.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-surface p-4">
          <p className="text-xs text-white/55">Repeat</p>
          <p className="mt-2 text-xl font-bold">{repeat}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-surface p-4">
          <p className="text-xs text-white/55">Total spend</p>
          <p className="mt-2 text-xl font-bold">${revenue.toFixed(0)}</p>
        </div>
      </div>

      <label className="flex h-11 items-center gap-2 rounded-full border border-white/10 bg-surface px-4 text-sm text-white/60">
        <Search className="size-4 shrink-0" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or phone"
          className="w-full bg-transparent text-white placeholder:text-white/40 focus:outline-none"
        />
      </label>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-surface p-8 text-center text-sm text-white/50">
          No players match “{query}”.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((c) => {
            const initials = c.name
              .split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <article
                key={c.phone}
                className="rounded-2xl border border-white/10 bg-surface p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-full bg-lime text-sm font-bold text-ink">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-white/50">
                      <Phone className="size-3" />
                      {c.phone}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      Bookings
                    </p>
                    <p className="mt-1 text-sm font-bold">{c.bookings}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      Private
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {c.privateSessions}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      Spent
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      ${c.spent.toFixed(0)}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[11px] text-white/45">
                  Last booking: {c.lastBooking}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
