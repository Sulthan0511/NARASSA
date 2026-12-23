import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getDB } from "@/lib/db";
import ProfileTabs from "@/components/ProfileTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil Saya" };

export default async function ProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login?next=/profile");

  const isAdmin = user.role === "admin";
  const db = await getDB();
  const myTx = isAdmin ? [] : db.txs.filter((t) => t.userId === user.id);
  const myApps = isAdmin ? [] : db.applications.filter((a) => a.userId === user.id);
  const myCerts = isAdmin ? [] : db.certificates.filter((c) => c.userId === user.id);
  const actMap = new Map(db.activities.map((a) => [a.id, a]));
  const totalDonated = myTx.reduce((s, t) => s + t.amount, 0);

  const stats = [
    { label: "Total Donasi", value: `Rp${totalDonated.toLocaleString("id-ID")}` },
    { label: "Program Didukung", value: String(new Set(myTx.map((t) => t.donationId)).size) },
    { label: "Kegiatan Diikuti", value: String(myApps.filter((a) => a.status === "Diterima").length) },
    { label: "Sertifikat", value: String(myCerts.length) },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <ProfileTabs
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          city: user.city || "",
          bio: user.bio || "",
          role: user.role,
          avatar: user.avatar || ""
        }}
        stats={stats}
        txs={myTx.map((t) => ({
          id: t.id,
          amount: t.amount,
          method: t.method,
          note: t.note,
          anon: t.anon,
          status: t.status || "Dikonfirmasi",
          date: t.createdAt,
          campaign: db.donations.find((d) => d.id === t.donationId)?.title || "Program dihapus",
        }))}
        apps={myApps.map((a) => {
          const act = actMap.get(a.activityId);
          return {
            id: a.id,
            activityId: a.activityId,
            title: a.activityTitle,
            status: a.status,
            date: a.appliedDate,
            // Link Drive dokumentasi hanya diberikan jika user berstatus Diterima pada kegiatan tersebut
            driveUrl: a.status === "Diterima" ? act?.driveUrl || "" : "",
          };
        })}
        certs={myCerts.map((c) => ({
          id: c.id,
          title: c.activityTitle,
          code: c.verificationCode,
          date: c.dateIssued,
        }))}
      />
    </div>
  );
}
