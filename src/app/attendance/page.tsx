import { redirect } from "next/navigation";
import Link from "next/link";
import { Ticket, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getDB } from "@/lib/db";
import AttendanceTabs from "@/components/AttendanceTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "E-Tiket & Absensi Relawan" };

export default async function AttendancePage() {
  const user = await getSessionUser();
  if (!user) redirect("/auth/login?next=/attendance");

  const db = await getDB();
  const actMap = new Map(db.activities.map((a) => [a.id, a]));
  const myApps = db.applications.filter((a) => a.userId === user.id);

  const tickets = myApps
    .filter((a) => a.status === "Diterima")
    .map((app) => {
      const act = actMap.get(app.activityId);
      const att = db.attendance.find(
        (x) => x.userId === user.id && x.activityId === app.activityId
      );
      return {
        applicationId: app.id,
        activityId: app.activityId,
        title: act?.title || app.activityTitle,
        date: act?.date || "-",
        location: act?.location || "-",
        organizer: act?.organizer || "NARASSA",
        qrPayload: `NARASSA-TICKET:${app.id}:${user.id}`,
        checkedInAt: att?.checkInAt || null,
      };
    });

  const pendingApps = myApps.filter((a) => a.status === "Menunggu");

  const records = db.attendance
    .filter((a) => a.userId === user.id)
    .slice(0, 10)
    .map((a) => ({
      id: a.id,
      at: a.checkInAt,
      activity:
        db.activities.find((x) => x.id === a.activityId)?.title || "Presensi kegiatan",
    }));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-gradient-to-br from-[#142818] to-[#1E7F3B] rounded-2xl flex items-center justify-center mx-auto shadow-sm">
          <Ticket className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900">
          E-Tiket Kehadiran Relawan
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          Tunjukkan QR Code E-Tiket di bawah ini kepada panitia di lokasi kegiatan untuk check-in kehadiran.
        </p>
      </div>

      {pendingApps.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">
              {pendingApps.length} pendaftaran sedang menunggu verifikasi admin
            </p>
            <p className="text-[11px] text-amber-800">
              QR E-Tiket akan muncul otomatis di halaman ini setelah pendaftaran dan/atau pembayaran Anda disetujui panitia.
            </p>
          </div>
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
          <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-slate-700 text-sm">Belum ada E-Tiket aktif</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Daftar kegiatan relawan terlebih dahulu. Setelah pendaftaran disetujui admin, QR E-Tiket Anda akan tersedia di sini.
          </p>
          <Link
            href="/activity"
            className="inline-block px-5 py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white font-bold text-xs rounded-full shadow-xs"
          >
            Jelajahi Kegiatan
          </Link>
        </div>
      ) : (
        <AttendanceTabs
          tickets={tickets}
          userName={user.name}
          volunteerId={user.volunteerId || "-"}
          currentUserId={user.id}
        />
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-2xs">
        <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-brand" /> Riwayat Kehadiran Terakhir
        </h2>
        {records.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">Belum ada presensi tercatat.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {records.map((r) => (
              <li key={r.id} className="py-2.5 flex justify-between items-center gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 truncate">{r.activity}</p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(r.at).toLocaleString("id-ID")}
                  </p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-brand shrink-0" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
