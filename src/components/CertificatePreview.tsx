"use client";

import { useState } from "react";
import { X, Award, Download } from "lucide-react";
import { toast } from "@/lib/client";

interface Cert {
  id: string;
  userId: string;
  recipientName: string;
  activityTitle: string;
  organizer: string;
  dateIssued: string;
  hoursCount: number;
  role: string;
  verificationCode: string;
}

export function downloadCertificatePng(cert: Cert) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#FCFDFC";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer decorative border
  ctx.strokeStyle = "#142818";
  ctx.lineWidth = 18;
  ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

  ctx.strokeStyle = "#1E7F3B";
  ctx.lineWidth = 4;
  ctx.strokeRect(66, 66, canvas.width - 132, canvas.height - 132);

  // Top green accent bar
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, "#142818");
  grad.addColorStop(1, "#1E7F3B");
  ctx.fillStyle = grad;
  ctx.fillRect(66, 66, canvas.width - 132, 18);

  ctx.textAlign = "center";

  // Brand Title
  ctx.fillStyle = "#142818";
  ctx.font = "900 44px sans-serif";
  ctx.fillText("NARASSA.id", canvas.width / 2, 180);

  ctx.fillStyle = "#64748B";
  ctx.font = "700 22px sans-serif";
  ctx.fillText("SERTIFIKAT KEIKUTSERTAAN RELAWAN", canvas.width / 2, 240);

  ctx.fillStyle = "#64748B";
  ctx.font = "400 24px sans-serif";
  ctx.fillText("Diberikan kepada:", canvas.width / 2, 330);

  // Recipient Name
  ctx.fillStyle = "#111813";
  ctx.font = "900 62px sans-serif";
  ctx.fillText(cert.recipientName, canvas.width / 2, 415);

  // Divider
  ctx.strokeStyle = "#CBD5E1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(320, 460);
  ctx.lineTo(canvas.width - 320, 460);
  ctx.stroke();

  ctx.fillStyle = "#475569";
  ctx.font = "italic 24px sans-serif";
  ctx.fillText("atas keikutsertaan dan dedikasinya dalam kegiatan:", canvas.width / 2, 520);

  // Activity Title (wrap if long)
  ctx.fillStyle = "#1E7F3B";
  ctx.font = "800 36px sans-serif";
  const words = `"${cert.activityTitle}"`.split(" ");
  let line = "";
  let y = 585;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 1180) {
      ctx.fillText(line, canvas.width / 2, y);
      line = w;
      y += 48;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, canvas.width / 2, y);

  // 3 Metadata Columns
  const colY = 740;
  const cols = [
    { label: "PERAN", value: cert.role, x: 400 },
    { label: "JAM KONTRIBUSI", value: `${cert.hoursCount} Jam`, x: 800 },
    { label: "TANGGAL TERBIT", value: cert.dateIssued, x: 1200 },
  ];
  for (const c of cols) {
    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 18px sans-serif";
    ctx.fillText(c.label, c.x, colY);
    ctx.fillStyle = "#1E293B";
    ctx.font = "800 26px sans-serif";
    ctx.fillText(c.value, c.x, colY + 38);
  }

  ctx.fillStyle = "#64748B";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(`Penyelenggara: ${cert.organizer}`, canvas.width / 2, 865);

  // Bottom Footer Line
  ctx.strokeStyle = "#E2E8F0";
  ctx.beginPath();
  ctx.moveTo(140, 930);
  ctx.lineTo(canvas.width - 140, 930);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 16px sans-serif";
  ctx.fillText("ID SERTIFIKAT", 140, 975);
  ctx.fillStyle = "#334155";
  ctx.font = "700 22px monospace";
  ctx.fillText(cert.id, 140, 1008);

  ctx.textAlign = "right";
  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 16px sans-serif";
  ctx.fillText("KODE VERIFIKASI", canvas.width - 140, 975);
  ctx.fillStyle = "#1E7F3B";
  ctx.font = "700 22px monospace";
  ctx.fillText(cert.verificationCode, canvas.width - 140, 1008);

  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `Sertifikat-NARASSA-${cert.id}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  toast("Sertifikat berhasil diunduh.");
}

export default function CertificatePreview({ cert }: { cert: Cert }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 font-bold text-xs rounded-xl transition cursor-pointer"
      >
        Pratinjau
      </button>
      <button
        type="button"
        onClick={() => downloadCertificatePng(cert)}
        className="w-1/2 py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" /> Unduh
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-3 space-y-3 shadow-2xl">
            <div className="flex justify-end gap-2 px-1">
              <button
                type="button"
                onClick={() => downloadCertificatePng(cert)}
                className="text-xs font-bold bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Unduh Sertifikat
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* SERTIFIKAT */}
            <div className="border-4 border-[#1E7F3B]/30 rounded-xl p-6 sm:p-8 text-center space-y-4 bg-[#FCFDFC]">
              <div className="flex items-center justify-center gap-2">
                <div className="w-8 h-8 bg-[#142818] rounded-lg flex items-center justify-center">
                  <Award className="w-4 h-4 text-white" />
                </div>
                <span className="font-black text-slate-900">
                  NARASSA<span className="text-[#1E7F3B]">.id</span>
                </span>
              </div>
              <p className="text-[10px] font-bold tracking-[0.3em] text-slate-400 uppercase">
                Sertifikat Keikutsertaan
              </p>
              <p className="text-xs text-slate-500">Diberikan kepada:</p>
              <p className="text-xl font-black text-slate-900">{cert.recipientName}</p>
              <div className="h-px bg-slate-200" />
              <p className="text-xs text-slate-600 italic">atas keikutsertaan dalam kegiatan:</p>
              <p className="text-sm font-bold text-[#1E7F3B] leading-snug">"{cert.activityTitle}"</p>
              <div className="grid grid-cols-3 gap-2 text-[10px] pt-2">
                <div>
                  <p className="text-slate-400 uppercase font-bold">Peran</p>
                  <p className="font-bold text-slate-700">{cert.role}</p>
                </div>
                <div>
                  <p className="text-slate-400 uppercase font-bold">Jam Kerja</p>
                  <p className="font-bold text-slate-700">{cert.hoursCount} Jam</p>
                </div>
                <div>
                  <p className="text-slate-400 uppercase font-bold">Tanggal</p>
                  <p className="font-bold text-slate-700">{cert.dateIssued}</p>
                </div>
              </div>
              <p className="text-[10px] text-slate-400">Penyelenggara: {cert.organizer}</p>
              <div className="flex justify-between items-end pt-3 border-t border-slate-200">
                <div className="text-left">
                  <p className="text-[9px] text-slate-400 uppercase font-bold">ID Sertifikat</p>
                  <p className="text-[10px] font-mono text-slate-600">{cert.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-[9px] text-slate-400 uppercase font-bold">Kode Verifikasi</p>
                  <p className="text-[10px] font-mono text-[#1E7F3B] font-bold">
                    {cert.verificationCode}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
