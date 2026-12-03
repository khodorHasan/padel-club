import { Download } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import BookingsTable from "@/components/admin/BookingsTable";
import { BOOKINGS } from "@/lib/admin-data";

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-4">
      <p className="text-xs text-white/55">{label}</p>
      <p className="mt-2 text-xl font-bold tracking-tight">{value}</p>
    </div>
  );
}

export default function AdminBookingsPage() {
  const countOf = (status: string) =>
    BOOKINGS.filter((b) => b.status === status).length;

  const expected = BOOKINGS.filter((b) => b.status !== "cancelled").reduce(
    (sum, b) => sum + b.amount,
    0,
  );

  return (
    <main className="flex-1 space-y-6 px-5 py-6 md:px-8 lg:px-10">
      <PageHeader
        eyebrow="Bookings"
        title="All bookings"
        description="Review, confirm, and manage every reservation."
        action={
          <button
            type="button"
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold transition hover:border-lime hover:text-lime sm:self-auto"
          >
            <Download className="size-4" />
            Export CSV
          </button>
        }
      />

      <section className="grid grid-cols-3 gap-3">
        <MiniStat label="Confirmed" value={String(countOf("confirmed"))} />
        <MiniStat label="Pending" value={String(countOf("pending"))} />
        <MiniStat label="Expected" value={`$${expected.toFixed(2)}`} />
      </section>

      <BookingsTable bookings={BOOKINGS} />
    </main>
  );
}
