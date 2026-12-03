import {
  Bell,
  CalendarDays,
  CircleDollarSign,
  Gauge,
  Search,
  Sparkles,
} from "lucide-react";
import StatCard from "@/components/admin/StatCard";
import RevenueChart from "@/components/admin/RevenueChart";
import CourtStatus from "@/components/admin/CourtStatus";
import BookingsTable from "@/components/admin/BookingsTable";
import { BOOKINGS, COURTS, REVENUE_WEEK } from "@/lib/admin-data";

const stats = [
  {
    label: "Today's bookings",
    value: "24",
    delta: "+12% vs last week",
    positive: true,
    icon: CalendarDays,
  },
  {
    label: "Revenue today",
    value: "$2,394",
    delta: "+8% vs last week",
    positive: true,
    icon: CircleDollarSign,
  },
  {
    label: "Court utilization",
    value: "62%",
    delta: "-3% vs last week",
    positive: false,
    icon: Gauge,
  },
  {
    label: "Private sessions",
    value: "6",
    delta: "+2 this week",
    positive: true,
    icon: Sparkles,
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="flex-1 px-5 py-6 md:px-8 lg:px-10">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/50">
            Wednesday, 2 December 2026
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
            Good evening, Admin
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Here is what is happening at B.Padel today.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex h-10 flex-1 items-center gap-2 rounded-full border border-white/10 bg-surface px-4 text-sm text-white/60 sm:w-64 sm:flex-none">
            <Search className="size-4 shrink-0" />
            <input
              type="search"
              placeholder="Search bookings"
              className="w-full bg-transparent text-white placeholder:text-white/40 focus:outline-none"
            />
          </label>
          <button
            type="button"
            aria-label="Notifications"
            className="relative grid size-10 shrink-0 place-items-center rounded-full border border-white/10 bg-surface transition hover:border-lime hover:text-lime"
          >
            <Bell className="size-4" />
            <span className="absolute top-2 right-2 size-2 rounded-full bg-lime" />
          </button>
          <div className="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-sm font-bold text-ink">
            A
          </div>
        </div>
      </header>

      {/* Stats */}
      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </section>

      {/* Revenue + courts */}
      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <RevenueChart data={REVENUE_WEEK} />
        <CourtStatus courts={COURTS} />
      </section>

      {/* Bookings */}
      <section className="mt-6">
        <BookingsTable bookings={BOOKINGS} />
      </section>
    </main>
  );
}
