import AdminNav from "@/components/admin/AdminNav";

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-dvh bg-ink">
      <AdminNav />
      <div className="flex min-w-0 flex-1 flex-col pb-24 lg:pb-0">
        {children}
      </div>
    </div>
  );
}
