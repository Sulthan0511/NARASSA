import Link from "next/link";
import { Award, CheckCircle2, AlertTriangle, ArrowLeft, ShieldCheck } from "lucide-react";
import { getDB } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Verifikasi Sertifikat Resmi NARASSA" };

export default async function VerifyCertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const queryCode = (code || "").trim();

  const db = await getDB();
  const cert = queryCode
    ? db.certificates.find(
        (c) => c.verificationCode.toUpperCase() === queryCode.toUpperCase()
      )
    : undefined;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <Link
        href="/certificates"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke E-Sertifikat
      </Link>

      {!queryCode ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 text-slate-500" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">Verifikasi Sertifikat NARASSA</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Pindai QR Code yang tertera pada dokumen sertifikat PDF untuk memeriksa keaslian
            sertifikat keikutsertaan kegiatan NARASSA secara resmi.
          </p>
        </div>
      ) : cert ? (
        <div className="bg-white border border-emerald-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-[#142818] via-[#1B3420] to-[#1E7F3B] p-6 text-white text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-200">
              Dokumen Resmi Terverifikasi
            </p>
            <h1 className="text-xl font-black">Sertifikat Asli &amp; Sah</h1>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="text-center space-y-1 pb-4 border-b border-slate-100">
              <p className="text-[11px] text-slate-400">Diberikan kepada</p>
              <p className="text-lg sm:text-xl font-black text-slate-900">{cert.recipientName}</p>
              <p className="text-xs font-bold text-[#1E7F3B] pt-1">
                &ldquo;{cert.activityTitle}&rdquo;
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">ID Sertifikat</p>
                <p className="font-mono font-bold text-slate-800 mt-0.5">{cert.id}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Kode Verifikasi</p>
                <p className="font-mono font-bold text-[#1E7F3B] mt-0.5">
                  {cert.verificationCode}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Peran &amp; Jam</p>
                <p className="font-bold text-slate-800 mt-0.5">
                  {cert.role} ({cert.hoursCount} Jam)
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-[10px] font-bold uppercase text-slate-400">Tanggal Terbit</p>
                <p className="font-bold text-slate-800 mt-0.5">{cert.dateIssued}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
              <span>Penyelenggara:</span>
              <span className="font-bold text-slate-800 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" /> {cert.organizer}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-red-200 rounded-2xl p-6 sm:p-8 text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">Sertifikat Tidak Ditemukan</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Kode verifikasi <span className="font-mono font-bold text-slate-700">{queryCode}</span>{" "}
            tidak terdaftar dalam sistem resmi NARASSA.
          </p>
        </div>
      )}
    </div>
  );
}
