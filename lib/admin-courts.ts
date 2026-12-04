import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Court } from "@/lib/admin-data";

const TZ = "Asia/Beirut";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const timeOf = (d: Date) =>
  d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  });

const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

type CourtRow = {
  id: string;
  code: string;
  name: string;
  status: string;
};

type BookingRow = {
  court_id: string | null;
  starts_at: string;
  ends_at: string;
  duration_min: number;
};

export type AdminCourt = Court & { rawStatus: string };

export async function getAdminCourts(): Promise<AdminCourt[]> {
  const now = new Date();
  const from = new Date(now.getTime() - 86_400_000).toISOString();
  const to = new Date(now.getTime() + 2 * 86_400_000).toISOString();

  const [settings, courts, bookings] = await Promise.all([
    supabaseAdmin
      .from("club_settings")
      .select("opens_at, closes_at")
      .eq("id", 1)
      .single(),
    supabaseAdmin
      .from("courts")
      .select("id, code, name, status")
      .order("sort_order"),
    supabaseAdmin
      .from("bookings")
      .select("court_id, starts_at, ends_at, duration_min")
      .neq("status", "cancelled")
      .gte("ends_at", from)
      .lte("starts_at", to),
  ]);

  const failed = [settings, courts, bookings].find((r) => r.error);
  if (failed?.error || !settings.data) {
    throw new Error(failed?.error?.message ?? "settings_missing");
  }

  const openMinutes =
    toMinutes(settings.data.closes_at) - toMinutes(settings.data.opens_at);
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86_400_000));

  const nextLabel = (d: Date) => {
    const k = dayKey(d);
    if (k === today) return timeOf(d);
    if (k === tomorrow) return `Tomorrow ${timeOf(d)}`;
    return `${d.toLocaleDateString("en-GB", { weekday: "short", timeZone: TZ })} ${timeOf(d)}`;
  };

  return ((courts.data ?? []) as CourtRow[]).map((c) => {
    const mine = ((bookings.data ?? []) as BookingRow[]).filter(
      (b) => b.court_id === c.id,
    );

    const bookedToday = mine
      .filter((b) => dayKey(new Date(b.starts_at)) === today)
      .reduce((sum, b) => sum + b.duration_min, 0);

    const utilization =
      openMinutes > 0
        ? Math.min(100, Math.round((bookedToday / openMinutes) * 100))
        : 0;

    const activeNow = mine.some(
      (b) => new Date(b.starts_at) <= now && now < new Date(b.ends_at),
    );

    const upcoming = mine
      .map((b) => new Date(b.starts_at))
      .filter((d) => d > now)
      .sort((a, b) => a.getTime() - b.getTime())[0];

    const status: Court["status"] =
      c.status === "maintenance"
        ? "Maintenance"
        : c.status === "in_use" || activeNow
          ? "In use"
          : "Open";

    return {
      code: c.code,
      name: c.name,
      utilization,
      status,
      nextSlot: upcoming ? nextLabel(upcoming) : "—",
      rawStatus: c.status,
    };
  });
}
