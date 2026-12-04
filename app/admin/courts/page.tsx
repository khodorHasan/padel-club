import PageHeader from "@/components/admin/PageHeader";
import CourtsManager from "@/components/admin/CourtsManager";
import { getAdminCourts } from "@/lib/admin-courts";

export const dynamic = "force-dynamic";

export default async function AdminCourtsPage() {
  const courts = await getAdminCourts();

  return (
    <main className="flex-1 space-y-6 px-5 py-6 md:px-8 lg:px-10">
      <PageHeader
        eyebrow="Courts"
        title="Court management"
        description="Live status, today's utilization, and the next booking for each court."
      />
      <CourtsManager courts={courts} />
    </main>
  );
}
