import AdminGuard from "@/components/auth/AdminGuard";
import AdminSidebar from "@/components/layout/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 w-full">
          {children}
        </main>
      </div>
    </AdminGuard>
  );
}
