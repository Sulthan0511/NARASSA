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

          

          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-3.5 shadow-2xs">
            <h3 className="text-sm font-extrabold text-slate-900">Detail Kegiatan</h3>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-2.5">
                <span className="text-slate-500 font-medium shrink-0">Penyelenggara</span>
                <span className="font-bold text-slate-900 sm:text-right break-words">{organizer}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-2.5">
                <span className="text-slate-500 font-medium shrink-0">Alamat / Lokasi</span>
                <span className="font-bold text-slate-900 sm:text-right break-words">{location}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-2.5">
                <span className="text-slate-500 font-medium shrink-0">Tanggal Pelaksanaan</span>
                <span className="font-bold text-slate-900 sm:text-right">{date}</span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4 py-2.5">
                <span className="text-slate-500 font-medium shrink-0">Kuota Relawan</span>
                <span className="font-extrabold text-slate-900 sm:text-right">
                  {registered} / {quota} peserta ({Math.max(0, quota - registered)} slot tersisa)
                </span>
              </div>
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
