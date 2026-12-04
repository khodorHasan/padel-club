import PageHeader from "@/components/admin/PageHeader";
import CustomersList from "@/components/admin/CustomersList";
import { getAdminCustomers } from "@/lib/admin-customers";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customers = await getAdminCustomers();

  return (
    <main className="flex-1 space-y-6 px-5 py-6 md:px-8 lg:px-10">
      <PageHeader
        eyebrow="Customers"
        title="Players"
        description="Everyone who has booked, built from bookings by phone number."
      />
      <CustomersList customers={customers} />
    </main>
  );
}
