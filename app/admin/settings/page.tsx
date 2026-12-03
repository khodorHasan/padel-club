import PageHeader from "@/components/admin/PageHeader";
import SettingsForm from "@/components/admin/SettingsForm";

export default function AdminSettingsPage() {
  return (
    <main className="flex-1 space-y-6 px-5 py-6 md:px-8 lg:px-10">
      <PageHeader
        eyebrow="Settings"
        title="Club settings"
        description="Update your club details, opening hours, pricing, and booking rules."
      />
      <SettingsForm />
    </main>
  );
}
