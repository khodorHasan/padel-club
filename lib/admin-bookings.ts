import { supabaseAdmin } from "@/lib/supabase-admin";
import type { Booking, BookingStatus, BookingType } from "@/lib/admin-data";

type Row = {
  reference: string;
  booking_type: string;
  starts_at: string;
  ends_at: string;
  amount: number | string;
  status: BookingStatus;
  courts: { name: string; code: string } | null;
  coaches: { name: string } | null;
  coaching_packages: { label: string } | null;
  customers: { full_name: string; phone: string } | null;
};

const TZ = "Asia/Beirut";
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TZ,
  });

function dateLabel(iso: string) {
  const d = new Date(iso);
  const key = dayKey(d);
  if (key === dayKey(new Date())) return "Today";
  if (key === dayKey(new Date(Date.now() + 86_400_000))) return "Tomorrow";
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  });
}

const TYPE: Record<string, BookingType> = {
  court: "Court",
  private: "Private",
  coach: "Coach",
};

export async function getAdminBookings(): Promise<Booking[]> {
  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select(
      "reference, booking_type, starts_at, ends_at, amount, status, courts(name, code), coaches(name), coaching_packages(label), customers(full_name, phone)",
    )
    .order("starts_at", { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.reference,
    player: r.customers?.full_name ?? "Unknown",
    phone: r.customers?.phone ?? "",
    court: r.courts
      ? `${r.courts.name} · ${r.courts.code}`
      : (r.coaching_packages?.label ?? r.coaches?.name ?? "Coach session"),
    date: dateLabel(r.starts_at),
    time: `${timeOf(r.starts_at)} – ${timeOf(r.ends_at)}`,
    type: TYPE[r.booking_type] ?? "Court",
    amount: Number(r.amount),
    status: r.status,
  }));
}
