import { supabaseAdmin } from "@/lib/supabase-admin";
import { getAdminBookings } from "@/lib/admin-bookings";
import { getAdminCourts, type AdminCourt } from "@/lib/admin-courts";
import type { Booking } from "@/lib/admin-data";

const TZ = "Asia/Beirut";
const DAY = 86_400_000;

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const daysAgo = (now: Date, n: number) => new Date(now.getTime() - n * DAY);
const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

type Row = {
  starts_at: string;
  duration_min: number;
  amount: number | string;
  booking_type: string;
  court_id: string | null;
};

export type DashboardStat = {
  key: "bookings" | "revenue" | "utilization" | "private";
  label: string;
  value: string;
  delta: string;
  positive: boolean;
};

export type DashboardData = {
  dateLabel: string;
  greeting: string;
  stats: DashboardStat[];
  revenue: { day: string; value: number }[];
  courts: AdminCourt[];
  bookings: Booking[];
};

function change(cur: number, prev: number, suffix = "vs last week") {
  if (prev === 0) {
    return cur === 0
      ? { delta: `No change ${suffix}`, positive: true }
      : { delta: `+100% ${suffix}`, positive: true };
  }
  const pct = Math.round(((cur - prev) / prev) * 100);
  return {
    delta: `${pct >= 0 ? "+" : ""}${pct}% ${suffix}`,
    positive: pct >= 0,
  };
}

export async function getDashboard(): Promise<DashboardData> {
  const now = new Date();
  // 15 days back covers this week, last week, and the week before for comparisons
  const from = daysAgo(now, 15).toISOString();
  const to = new Date(now.getTime() + 2 * DAY).toISOString();

  const [settings, activeCourts, rowsRes, bookings, courts] = await Promise.all(
    [
      supabaseAdmin
        .from("club_settings")
        .select("opens_at, closes_at")
        .eq("id", 1)
        .single(),
      supabaseAdmin.from("courts").select("id").neq("status", "maintenance"),
      supabaseAdmin
        .from("bookings")
        .select("starts_at, duration_min, amount, booking_type, court_id")
        .neq("status", "cancelled")
        .gte("starts_at", from)
        .lte("starts_at", to),
      getAdminBookings(),
      getAdminCourts(),
    ],
  );

  if (settings.error || !settings.data) {
    throw new Error(settings.error?.message ?? "settings_missing");
  }
  if (activeCourts.error) throw new Error(activeCourts.error.message);
  if (rowsRes.error) throw new Error(rowsRes.error.message);

  const rows = (rowsRes.data ?? []) as Row[];
  const courtCount = activeCourts.data?.length ?? 0;
  const openMinutes =
    toMinutes(settings.data.closes_at) - toMinutes(settings.data.opens_at);
  const capacity = openMinutes * courtCount;

  const onDay = (key: string) =>
    rows.filter((r) => dayKey(new Date(r.starts_at)) === key);
  const sumAmount = (rs: Row[]) => rs.reduce((s, r) => s + Number(r.amount), 0);
  const sumMinutes = (rs: Row[]) => rs.reduce((s, r) => s + r.duration_min, 0);
  const utilization = (rs: Row[]) =>
    capacity > 0
      ? Math.min(100, Math.round((sumMinutes(rs) / capacity) * 100))
      : 0;

  const todayRows = onDay(dayKey(now));
  const lastWeekRows = onDay(dayKey(daysAgo(now, 7)));

  // Private and coaching sessions: last 7 days vs the 7 days before
  const thisWeekKeys = Array.from({ length: 7 }, (_, i) =>
    dayKey(daysAgo(now, i)),
  );
  const prevWeekKeys = Array.from({ length: 7 }, (_, i) =>
    dayKey(daysAgo(now, i + 7)),
  );
  const privateIn = (keys: string[]) =>
    rows.filter(
      (r) =>
        r.booking_type !== "court" &&
        keys.includes(dayKey(new Date(r.starts_at))),
    ).length;

  const privateThis = privateIn(thisWeekKeys);
  const privatePrev = privateIn(prevWeekKeys);

  const bookingsChange = change(todayRows.length, lastWeekRows.length);
  const revenueChange = change(
    Math.round(sumAmount(todayRows)),
    Math.round(sumAmount(lastWeekRows)),
  );
  const utilChange = change(utilization(todayRows), utilization(lastWeekRows));
  const privateChange = change(privateThis, privatePrev, "vs previous 7 days");

  const stats: DashboardStat[] = [
    {
      key: "bookings",
      label: "Today's bookings",
      value: String(todayRows.length),
      ...bookingsChange,
    },
    {
      key: "revenue",
      label: "Revenue today",
      value: `$${Math.round(sumAmount(todayRows)).toLocaleString("en-US")}`,
      ...revenueChange,
    },
    {
      key: "utilization",
      label: "Court utilization",
      value: `${utilization(todayRows)}%`,
      ...utilChange,
    },
    {
      key: "private",
      label: "Private & coaching (7 days)",
      value: String(privateThis),
      ...privateChange,
    },
  ];

  // Oldest day first, today last
  const revenue = Array.from({ length: 7 }, (_, i) => {
    const d = daysAgo(now, 6 - i);
    return {
      day: d.toLocaleDateString("en-US", { weekday: "short", timeZone: TZ }),
      value: Math.round(sumAmount(onDay(dayKey(d)))),
    };
  });

  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      hour12: false,
      timeZone: TZ,
    }).format(now),
  );
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const dateLabel = now.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: TZ,
  });

  return { dateLabel, greeting, stats, revenue, courts, bookings };
}
