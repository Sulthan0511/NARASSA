"use client";

import {
  CheckCircle2,
  Gift,
  FileText,
  Award,
} from "lucide-react";

export default function ActivityTabs({
  description,
  organizer,
  location,
  date,
  quota,
  registered,
  requirements,
  perks,
}: {
  description: string;
  organizer: string;
  location: string;
  date: string;
  quota: number;
  registered: number;
  requirements: string[];
  perks: string[];
}) {
  const paragraphs = description.split(/\n+/).filter(Boolean);

  return (
    <div className="space-y-6 pt-2 border-t border-slate-100">
          {/* Deskripsi Kegiatan */}
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Tentang Kegiatan
            </h3>
            <div className="text-sm text-slate-600 leading-relaxed space-y-3 font-normal">
              {paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>

          {/* Kotak Info Sertifikat / Member Ala Peduly */}
          <div className="bg-brand-soft border border-brand-light rounded-2xl p-4 flex items-start gap-3">
            <Award className="w-5 h-5 text-brand shrink-0 mt-0.5" />
            <div className="text-xs text-slate-800 leading-relaxed">
              <strong className="font-extrabold text-brand-dark">Tersedia E-Sertifikat Resmi: </strong>
              Selesaikan kegiatan relawan (tercatat hadir via absensi QR code saat acara) untuk otomatis mendapatkan e-sertifikat ber-barcode resmi NARASSA dan jam kontribusi sosial.
            </div>
          </div>

          {/* Kotak Detail Kegiatan Ala Peduly */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3.5 shadow-2xs">
            <h3 className="text-sm font-extrabold text-slate-900">Detail Kegiatan</h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Penyelenggara</span>
                <span className="font-bold text-slate-900">{organizer}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Alamat / Lokasi</span>
                <span className="font-bold text-slate-900">{location}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Tanggal Pelaksanaan</span>
                <span className="font-bold text-slate-900">{date}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Kuota Relawan</span>
                <span className="font-extrabold text-slate-900">
                  {registered} / {quota} peserta ({Math.max(0, quota - registered)} slot tersisa)
                </span>
              </div>
            </div>

            {/* Tombol Lihat Guidebook Ala Peduly */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => alert("Guidebook teknis dan rincian rundown akan dibagikan via grup WhatsApp relawan resmi.")}
                className="w-full py-2.5 rounded-full border border-slate-300 hover:border-slate-400 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <FileText className="w-3.5 h-3.5" /> Lihat Guidebook Kegiatan
              </button>
            </div>
          </div>

          {/* Syarat Keikutsertaan */}
          {requirements.length > 0 && (
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3 shadow-2xs">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                Syarat Keikutsertaan
              </h3>
              <ul className="space-y-2">
                {requirements.map((r) => (
                  <li key={r} className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Perks Relawan */}
          {perks.length > 0 && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-brand" /> Fasilitas &amp; Perks Relawan
              </h3>
              <div className="flex flex-wrap gap-2">
                {perks.map((p) => (
                  <span
                    key={p}
                    className="text-[11px] font-bold bg-white border border-slate-200 text-slate-800 px-3 py-1.5 rounded-xl shadow-2xs"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}
      </div>
  );
}
