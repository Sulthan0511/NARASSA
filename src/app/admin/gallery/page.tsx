import { getAdminInitialData } from "@/lib/admin-data";
import AdminGalleryClient from "@/components/admin/AdminGalleryClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dokumentasi — Admin NARASSA" };

export default async function AdminGalleryPage() {
  const { db } = await getAdminInitialData();
  const { getGalleryItems } = await import("@/lib/db");
  const items = getGalleryItems(db);
  const activities = db.activities.map((a) => ({ id: a.id, title: a.title }));

  return <AdminGalleryClient initialItems={items} activities={activities} />;
}
