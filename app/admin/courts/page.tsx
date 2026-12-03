import PageHeader from "@/components/admin/PageHeader";
import CourtsManager from "@/components/admin/CourtsManager";
import { COURTS } from "@/lib/admin-data";

export default function AdminCourtsPage() {
  return (
    <main className="flex-1 space-y-6 px-5 py-6 md:px-8 lg:px-10">
      <PageHeader
        eyebrow="Courts"
        title="Court management"
        description="Monitor utilization and take courts out of service for maintenance."
      />
      <CourtsManager initial={COURTS} />
    </main>
  );
}
