import { getAdminInitialData } from "@/lib/admin-data";
import AdminCertificatesClient from "@/components/admin/AdminCertificatesClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "E-Sertifikat — Admin NARASSA" };

export default async function AdminCertificatesPage() {
  const { db } = await getAdminInitialData();
  const userMap = new Map(db.users.map((u) => [u.id, u]));

  const activities = db.activities.map((a) => {
    const accepted = db.applications
      .filter((app) => app.activityId === a.id && app.status === "Diterima")
      .map((app) => {
        const u = userMap.get(app.userId);
        return {
          userId: app.userId,
          name: u?.name || app.name,
          email: u?.email || app.email,
        };
      });

    return {
      id: a.id,
      title: a.title,
      date: a.date,
      acceptedCount: accepted.length,
      participants: accepted,
      certificateTemplate: a.certificateTemplate || "",
    };
  });

  return (
    <AdminCertificatesClient
      activities={activities}
      certificates={db.certificates}
    />
  );
}
