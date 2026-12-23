import Link from "next/link";
import { ArrowRight, CalendarDays, CircleDollarSign, FileText, Users } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getAdminInitialData } from "@/lib/admin-data";
import { formatRupiah, formatShortRupiah } from "@/lib/format";
import { isPending } from "@/lib/payment";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Overview — NARASSA" };

export default async function AdminOverviewPage() {
  const [user, { db }] = await Promise.all([getSessionUser(), getAdminInitialData()]);

  const totalCollected = db.donations.reduce((s, d) => s + d.collected, 0);
  const pendingDonations = db.txs.filter(isPending).length;
  const pendingApps = db.applications.filter((a) => a.status === "Menunggu").length;
  const acceptedParticipants = db.applications.filter((a) => a.status === "Diterima").length;

  // Build 12-bar visual chart from donation progress / transactions
  const topPrograms = [...db.donations].sort((a, b) => b.collected - a.collected).slice(0, 5);
  const maxProg = Math.max(1, ...topPrograms.map((d) => d.collected));
  const recentTxs = db.txs.slice(0, 6);
  const donMap = new Map(db.donations.map((d) => [d.id, d.title]));

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-slate-500">Ringkasan operasional NARASSA</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#142818] tracking-tight mt-0.5">
            Selamat datang, {user?.name || "Admin"}
          </h1>
        </div>
        <p className="text-xs font-semibold text-slate-500 bg-white border border-slate-200/80 rounded-full px-3.5 py-1.5 w-fit">
          {new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Two Primary Dark-Green Feature Cards (Image 2 Style) */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Left: Donation Overview Card */}
        <div className="lg:col-span-7 bg-gradient-to-br from-[#142818] via-[#1B3822] to-[#1E7F3B] rounded-3xl p-6 text-white flex flex-col justify-between gap-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-white/75">Total Dana Terkumpul</p>
              <p className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                {formatRupiah(totalCollected)}
              </p>
            </div>
            <Link
              href="/admin/donations"
              className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition shrink-0"
            >
              Lihat Program
            </Link>
          </div>

          {/* Clean Bar Visualization */}
          <div className="space-y-2">
            <div className="grid grid-cols-5 gap-3 items-end h-28 pt-2">
              {topPrograms.map((p) => {
                const hPct = Math.max(12, Math.round((p.collected / maxProg) * 100));
                return (
                  <div key={p.id} className="h-full flex flex-col justify-end items-center gap-1.5">
                    <div
                      className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-[#65C947]/40 to-[#65C947] transition-all"
                      style={{ height: `${hPct}%` }}
                      title={`${p.title}: ${formatRupiah(p.collected)}`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-5 gap-3 text-center">
              {topPrograms.map((p) => (
                <p key={p.id} className="text-[10px] text-white/70 truncate">
                  {p.category || "Donasi"}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Quick Action Queue Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#16311D] via-[#1C4728] to-[#1E7F3B] rounded-3xl p-6 text-white flex flex-col justify-between gap-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white/75">Antrean Verifikasi</p>
              <p className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                {pendingDonations + pendingApps}
              </p>
              <p className="text-xs text-white/75 mt-1">
                {pendingDonations} donasi · {pendingApps} kandidat relawan menunggu tindakan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/admin/verify"
              className="px-4 py-2.5 rounded-full bg-white text-[#142818] hover:bg-emerald-50 text-xs font-extrabold text-center transition"
            >
              Cek Donasi
            </Link>
            <Link
              href="/admin/activities"
              className="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold text-center transition"
            >
              Scan Tiket
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Grid: 4 Clean Metric Cards + Recent Transactions Table */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <Link
            href="/admin/donations"
            className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 hover:shadow-sm transition"
          >
            <CircleDollarSign className="w-5 h-5 text-[#1E7F3B]" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Program Donasi</p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">{db.donations.length}</p>
            </div>
          </Link>

          <Link
            href="/admin/activities"
            className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 hover:shadow-sm transition"
          >
            <CalendarDays className="w-5 h-5 text-[#1E7F3B]" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Kegiatan Relawan</p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">{db.activities.length}</p>
            </div>
          </Link>

          <Link
            href="/admin/users"
            className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 hover:shadow-sm transition"
          >
            <Users className="w-5 h-5 text-[#1E7F3B]" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Total Pengguna</p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">{db.users.length}</p>
            </div>
          </Link>

          <Link
            href="/admin/applications"
            className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 hover:shadow-sm transition"
          >
            <FileText className="w-5 h-5 text-[#1E7F3B]" />
            <div>
              <p className="text-xs font-semibold text-slate-500">Relawan Diterima</p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">{acceptedParticipants}</p>
            </div>
          </Link>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-extrabold text-sm text-slate-900">Transaksi Terbaru</h2>
            <Link
              href="/admin/transactions"
              className="text-xs font-bold text-[#1E7F3B] hover:underline inline-flex items-center gap-1"
            >
              Lihat semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-2 pr-3">Donatur</th>
                  <th className="py-2 pr-3">Program</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTxs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      Belum ada transaksi.
                    </td>
                  </tr>
                ) : (
                  recentTxs.map((t) => {
                    const st = t.status || "Dikonfirmasi";
                    return (
                      <tr key={t.id}>
                        <td className="py-2.5 pr-3 font-bold text-slate-800 whitespace-nowrap">
                          {t.anon ? "Anonim" : t.donorName}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-500 max-w-[180px] truncate">
                          {donMap.get(t.donationId) || t.donationId}
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              st === "Dikonfirmasi"
                                ? "bg-emerald-50 text-[#1E7F3B]"
                                : st === "Ditolak"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {st}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-black text-slate-900 whitespace-nowrap">
                          {formatShortRupiah(t.amount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
