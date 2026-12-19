import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { daysLeft, formatRupiah } from "@/lib/format";
import RegisterButton from "@/components/RegisterButton";
import ActivityTabs from "@/components/ActivityTabs";

export const revalidate = 15;

export default async function ActivityDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [db, user] = await Promise.all([getDB(), getSessionUser()]);
  const item = db.activities.find((a) => a.id === id);
  if (!item) notFound();
  const myApp = user
    ? db.applications.find((a) => a.activityId === item.id && a.userId === user.id)
    : undefined;

  const related = db.activities.filter((a) => a.id !== item.id).slice(0, 3);
  const sisaHari = daysLeft(item.deadline);

  return (
    <div className="min-h-screen bg-sage pb-24 sm:pb-28">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          {/* ============================================================== */}
          {/* KOLOM UTAMA (KIRI - 2 KOLOM) SESUAI REFERENSI PEDULY           */}
          {/* ============================================================== */}
          <div className="lg:col-span-2 space-y-0">
            {/* 1. Hero Image dengan Tombol Kembali & Share di atas */}
            <div className="relative rounded-t-3xl overflow-hidden shadow-xs bg-slate-900">
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-64 sm:h-80 md:h-96 object-cover"
              />
              {/* Tombol Back di Kiri Atas */}
              <Link
                href="/activity"
                className="absolute top-4 left-4 w-9 h-9 rounded-full bg-slate-900/60 hover:bg-slate-900/80 backdrop-blur-md text-white flex items-center justify-center transition shadow-md"
                aria-label="Kembali"
              >
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </div>

            {/* 2. Kartu Konten Mengambang (Rounded Top Card) Menimpa Banner */}
            <div className="-mt-6 relative bg-white rounded-3xl p-5 sm:p-7 space-y-5 border border-slate-200/80 shadow-xs">
              {/* Judul Kegiatan */}
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
                {item.title}
              </h1>

              {/* Informasi Kegiatan */}
              <ActivityTabs
                description={item.description}
                organizer={item.organizer}
                location={item.location}
                date={item.date}
                quota={item.quota}
                registered={item.registered}
                requirements={item.requirements}
                perks={item.perks}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* SIDEBAR KANAN PALET RESMI NARASSA                              */}
          {/* ============================================================== */}
          <aside className="lg:col-span-1 space-y-5">
            {/* Card Hero Sapaan Pengguna */}
            <div className="bg-gradient-to-br from-[#142818] via-[#1B3420] to-[#1E7F3B] text-white rounded-3xl p-5 space-y-3 shadow-sm">
              <p className="text-[10px] uppercase font-bold tracking-wider text-[#65C947]">
                Platform Relawan &amp; Donasi
              </p>
              <h3 className="text-lg font-black leading-snug">
                Halo, Sahabat Baik! Siap Mengabdi?
              </h3>
              <p className="text-xs text-white/85 leading-relaxed">
                Bergabunglah bersama ribuan relawan di seluruh Indonesia dan wujudkan perubahan nyata.
              </p>
              <Link
                href="/activity"
                className="inline-block px-4 py-2 bg-white text-[#142818] font-bold text-xs rounded-full hover:bg-[#DCF0E3] transition shadow-2xs"
              >
                Jelajahi Aksi Relawan &rarr;
              </Link>
            </div>

            {/* Aksi Sosial / Kegiatan Lainnya */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                  Kegiatan Serupa
                </h4>
                <Link href="/activity" className="text-xs font-bold text-brand-dark hover:underline">
                  Lihat Semua &rarr;
                </Link>
              </div>

              <div className="space-y-3">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/activity/${rel.id}`}
                    className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50 transition group"
                  >
                    <img
                      src={rel.image}
                      alt={rel.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-slate-900 group-hover:text-brand-dark transition line-clamp-1 leading-snug">
                        {rel.title}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {rel.location} · {rel.date}
                      </p>
                      <p className="text-xs font-bold text-emerald-700 mt-1">
                        {(rel.fee ?? 0) > 0 ? formatRupiah(rel.fee!) : "Gratis"} · {rel.quota - rel.registered} slot
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

           
          </aside>
        </div>
      </div>

      {/* ============================================================== */}
      {/* STICKY BOTTOM ACTION BAR (PALET NARASSA)                        */}
      {/* ============================================================== */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200/80 py-3 px-4 shadow-lg">
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <p className="text-xs text-slate-500 font-semibold">
              Tutup {item.deadline} · <strong className="text-brand-dark">{sisaHari > 0 ? `${sisaHari} hari lagi` : "Ditutup"}</strong>
            </p>
            <p className="text-xs font-bold text-slate-800">
              Biaya Partisipasi:{" "}
              <span className="text-emerald-700 font-black">
                {(item.fee ?? 0) > 0 ? formatRupiah(item.fee!) : "Gratis"}
              </span>{" "}
              ({item.registered}/{item.quota} Terdaftar)
            </p>
          </div>

          <RegisterButton
            item={item}
            label="Daftar Sekarang"
            applicationStatus={myApp?.status}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-black text-sm rounded-full shadow-md transition cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
