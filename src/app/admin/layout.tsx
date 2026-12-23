import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import AdminSidebarShell from "@/components/admin/AdminSidebarShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  return (
    <AdminSidebarShell adminName={user.name} adminEmail={user.email}>
      {children}
    </AdminSidebarShell>
  );
}
