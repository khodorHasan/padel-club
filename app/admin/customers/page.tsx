import PageHeader from "@/components/admin/PageHeader";
import CustomersList, {
  type CustomerRow,
} from "@/components/admin/CustomersList";
import { BOOKINGS } from "@/lib/admin-data";

// Group bookings by phone number to build the customer list.
function buildCustomers(): CustomerRow[] {
  const map = new Map<string, CustomerRow>();

  for (const b of BOOKINGS) {
    const row = map.get(b.phone) ?? {
      name: b.player,
      phone: b.phone,
      bookings: 0,
      privateSessions: 0,
      spent: 0,
      lastBooking: b.date,
    };

    row.bookings += 1;
    row.lastBooking = b.date;
    if (b.type === "Private") row.privateSessions += 1;
    if (b.status !== "cancelled") row.spent += b.amount;

    map.set(b.phone, row);
  }

  return [...map.values()].sort((a, b) => b.spent - a.spent);
}

export default function AdminCustomersPage() {
  const customers = buildCustomers();

  return (
    <main className="flex-1 space-y-6 px-5 py-6 md:px-8 lg:px-10">
      <PageHeader
        eyebrow="Customers"
        title="Players"
        description="Everyone who has booked a court, sorted by total spend."
      />
      <CustomersList customers={customers} />
    </main>
  );
}
