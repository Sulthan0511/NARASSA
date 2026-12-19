import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { formatRupiah } from "@/lib/format";
import { isPending } from "@/lib/payment";
import AdminPanel from "@/components/AdminPanel";
import {
  Wallet,
  CalendarDays,
  Users,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Panel Admin NARASSA" };

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  const db = await getDB({ fresh: true });
  const totalCollected = db.donations.reduce((s, d) => s + d.collected, 0);
  const userMap = new Map(db.users.map((u) => [u.id, u]));

  const stats = [
    {
      label: "Total Terkumpul",
      value: formatRupiah(totalCollected),
      badge: "Akumulatif",
      icon: Wallet,
      color: "bg-emerald-50 text-[#1E7F3B]",
      badgeColor: "bg-emerald-50 text-[#1E7F3B]",
    },
    {
      label: "Program Donasi",
      value: String(db.donations.length),
      badge: "Aktif",
      icon: ShieldCheck,
      color: "bg-blue-50 text-blue-700",
      badgeColor: "bg-blue-50 text-blue-700",
    },
    {
      label: "Kegiatan Relawan",
      value: String(db.activities.length),
      badge: "Berjalan",
      icon: CalendarDays,
      color: "bg-purple-50 text-purple-700",
      badgeColor: "bg-purple-50 text-purple-700",
    },
    {
      label: "Kandidat Menunggu",
      value: String(db.applications.filter((a) => a.status === "Menunggu").length),
      badge: "Review",
      icon: Users,
      color: "bg-indigo-50 text-indigo-700",
      badgeColor: "bg-indigo-50 text-indigo-700",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Dark Green Gradient Admin Header */}
      <div className="bg-gradient-to-r from-[#142818] via-[#1B3420] to-[#1E7F3B] rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Admin NARASSA
          </h1>
          <p className="text-xs sm:text-sm text-white/80 max-w-2xl leading-relaxed">
            Pusat kendali donasi QRIS pribadi, verifikasi transfer, koordinasi relawan lapangan, pemantauan analitik harian, dan penerbitan e-sertifikat kegiatan.
          </p>
        </div>
        <span className="text-xs font-extrabold bg-white/15 border border-white/25 text-white px-4 py-2 rounded-full backdrop-blur-xs self-start sm:self-auto shrink-0">
          {user.name}
        </span>
      </div>

      {/* 4 Main Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs hover:shadow-xs transition"
            >
              <div className="flex items-center justify-between">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${s.badgeColor}`}>
                  {s.badge}
                </span>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-black text-slate-900 tracking-tight truncate">
                  {s.value}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-tight mt-0.5">
                  {s.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <AdminPanel
        initial={{
          applications: db.applications,
          txs: db.txs,
          certificates: db.certificates,
          users: db.users.map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            phone: u.phone || "",
            role: u.role,
            volunteerId: u.volunteerId,
            avatar: u.avatar || "",
            gender: u.gender || "",
            city: u.city || "",
            bio: u.bio || "",
            createdAt: u.createdAt,
          })),
          activities: db.activities.map((a) => ({
            id: a.id,
            title: a.title,
            category: a.category,
            type: a.type,
            location: a.location,
            date: a.date,
            deadline: a.deadline,
            quota: a.quota,
            registered: a.registered,
            fee: a.fee ?? 0,
            description: a.description,
            absenCode: a.absenCode,
            image: a.image,
          })),
          donations: db.donations.map((d) => ({
            id: d.id,
            title: d.title,
            category: d.category,
            organizer: d.organizer,
            target: d.target,
            collected: d.collected,
            donorsCount: d.donorsCount,
            endDate: d.endDate,
            urgent: d.urgent,
            verified: d.verified,
            description: d.description,
            image: d.image,
          })),
          attendance: db.attendance.map((a) => {
            const u = userMap.get(a.userId);
            return {
              id: a.id,
              userId: a.userId,
              activityId: a.activityId,
              name: u?.name || "Relawan",
              volunteerId: u?.volunteerId || "-",
              checkInAt: a.checkInAt,
            };
          }),
        }}
      />
    </div>
  );
}
