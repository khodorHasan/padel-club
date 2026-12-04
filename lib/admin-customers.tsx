import { supabaseAdmin } from "@/lib/supabase-admin";
import type { CustomerRow } from "@/components/admin/CustomersList";

const TZ = "Asia/Beirut";

type Row = {
  starts_at: string;
  booking_type: string;
  amount: number | string;
  status: string;
  customers: { full_name: string; phone: string } | null;
};

const dateLabel = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TZ,
  });

// Players are identified by phone number. Bookings are sorted newest first,
// so the first row seen for a phone holds the latest name and date.
export async function getAdminCustomers(): Promise<CustomerRow[]> {
  const { data, error } = await supabaseAdmin
    .from("bookings")
    .select(
      "starts_at, booking_type, amount, status, customers(full_name, phone)",
    )
    .order("starts_at", { ascending: false });

  if (error) throw new Error(error.message);

  const map = new Map<string, CustomerRow>();

  for (const r of (data ?? []) as unknown as Row[]) {
    if (!r.customers) continue;
    const phone = r.customers.phone;

    const row: CustomerRow = map.get(phone) ?? {
      name: r.customers.full_name,
      phone,
      bookings: 0,
      privateSessions: 0,
      spent: 0,
      lastBooking: dateLabel(r.starts_at),
    };

    row.bookings += 1;
    if (r.booking_type === "private" || r.booking_type === "coach") {
      row.privateSessions += 1;
    }
    if (r.status !== "cancelled") {
      row.spent += Number(r.amount);
    }

    map.set(phone, row);
  }

  // Most bookings first, then total spend
  return [...map.values()].sort(
    (a, b) => b.bookings - a.bookings || b.spent - a.spent,
  );
}
