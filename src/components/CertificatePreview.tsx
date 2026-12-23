"use client";

import { useState } from "react";
import { X, Award, Download, Loader2 } from "lucide-react";
import { toast } from "@/lib/client";
import { toTitleCase } from "@/lib/format";

interface Cert {
  id: string;
  userId: string;
  activityId?: string;
  recipientName: string;
  activityTitle: string;
  organizer: string;
  dateIssued: string;
  hoursCount: number;
  role: string;
  verificationCode: string;
  templateUrl?: string;
}

async function rasterizeTemplateToPng(url: string): Promise<string> {
  // Fetch sebagai blob agar bekerja konsisten untuk PNG, JPG, WebP, maupun SVG
  let objectUrl = "";
  let src = url;
  if (!url.startsWith("data:") && !url.startsWith("blob:")) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        src = objectUrl;
      }
    } catch {
      /* fallback ke URL langsung */
    }
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 2000;
        canvas.height = 1414;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas tidak tersedia."));
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngData = canvas.toDataURL("image/png");
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        resolve(pngData);
      } catch (e) {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        reject(e);
      }
    };
    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error("Gagal memuat desain template sertifikat."));
    };
    img.src = src;
  });
}

export async function downloadCertificatePdf(cert: Cert) {
  const { jsPDF } = await import("jspdf");
  const displayName = toTitleCase(cert.recipientName);

  // Landscape A4: 297mm x 210mm
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const w = 297;
  const h = 210;

  // MODE 1: Template Desain yang diunggah Admin (PNG/JPG/WebP/SVG -> selalu PDF)
  if (cert.templateUrl) {
    try {
      const templatePng = await rasterizeTemplateToPng(cert.templateUrl);
      doc.addImage(templatePng, "PNG", 0, 0, w, h);

      // Nama Peserta — tepat di tengah area nama pada template
      doc.setTextColor(27, 67, 50); // Deep Forest Green (#1B4332)
      doc.setFont("times", "bolditalic");
      const nameLength = displayName.length;
      const fontSize = nameLength > 34 ? 22 : nameLength > 26 ? 26 : 32;
      doc.setFontSize(fontSize);
      doc.text(displayName, w / 2, h * 0.435, { align: "center" });

      const safeName = displayName.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 40);
      doc.save(`Sertifikat-${safeName || cert.id}.pdf`);
      toast("Sertifikat PDF berhasil diunduh.");
      return;
    } catch {
      toast("Template gagal dimuat ke PDF, menggunakan format standar.", "error");
    }
  }

  // MODE 2: Fallback Desain Standar NARASSA (tanpa QR)
  doc.setFillColor(252, 253, 252);
  doc.rect(0, 0, w, h, "F");

  doc.setDrawColor(20, 40, 24);
  doc.setLineWidth(3);
  doc.rect(8, 8, w - 16, h - 16);

  doc.setDrawColor(30, 127, 59);
  doc.setLineWidth(0.6);
  doc.rect(12.5, 12.5, w - 25, h - 25);

  doc.setFillColor(20, 40, 24);
  doc.rect(12.5, 12.5, w - 25, 3.5, "F");

  doc.setTextColor(20, 40, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NARASSA.id", w / 2, 36, { align: "center" });

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("SERTIFIKAT KEIKUTSERTAAN RELAWAN", w / 2, 45, { align: "center" });

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Diberikan kepada:", w / 2, 62, { align: "center" });

  doc.setTextColor(17, 24, 19);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(displayName, w / 2, 76, { align: "center" });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(60, 84, w - 60, 84);

  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(11);
  doc.text("atas keikutsertaan dan dedikasinya dalam kegiatan:", w / 2, 95, { align: "center" });

  doc.setTextColor(30, 127, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(`"${cert.activityTitle}"`, 210);
  doc.text(titleLines, w / 2, 106, { align: "center" });

  const metaY = Math.min(136, 106 + titleLines.length * 7 + 12);

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(`Tanggal Terbit: ${cert.dateIssued}`, w / 2, metaY, { align: "center" });
  doc.text(`Penyelenggara: ${cert.organizer}`, w / 2, metaY + 8, { align: "center" });

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(24, 165, w - 24, 165);

  doc.setTextColor(148, 163, 184);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("ID SERTIFIKAT", w / 2, 175, { align: "center" });
  doc.setTextColor(51, 65, 85);
  doc.setFont("courier", "bold");
  doc.setFontSize(10.5);
  doc.text(cert.id, w / 2, 181, { align: "center" });

  doc.save(`Sertifikat-NARASSA-${cert.id}.pdf`);
  toast("Sertifikat PDF berhasil diunduh.");
}

export default function CertificatePreview({ cert }: { cert: Cert }) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadCertificatePdf(cert);
    } catch {
      toast("Gagal membuat PDF sertifikat.", "error");
    } finally {
      setDownloading(false);
    }
  };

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
        disabled={downloading}
        onClick={handleDownload}
        className="w-1/2 py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
      >
        {downloading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Download className="w-3.5 h-3.5" />
        )}
        {downloading ? "Menyiapkan..." : "Unduh PDF"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full p-3 sm:p-4 space-y-3 shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end items-center gap-2 px-1">
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownload}
                className="text-xs font-bold bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {downloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                Unduh PDF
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

            {cert.templateUrl ? (
              <div className="relative w-full aspect-[297/210] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cert.templateUrl}
                  alt={`Sertifikat ${cert.recipientName}`}
                  className="w-full h-full object-cover"
                />
                {/* Recipient Name Overlay */}
                <div className="absolute inset-x-[10%] top-[43.5%] -translate-y-1/2 text-center">
                  <span className="font-serif italic font-bold text-[#1B4332] text-lg sm:text-3xl md:text-4xl drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)]">
                    {toTitleCase(cert.recipientName)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="border-4 border-[#1E7F3B]/30 rounded-xl p-5 sm:p-8 text-center space-y-4 bg-[#FCFDFC]">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-8 h-8 bg-[#142818] rounded-lg flex items-center justify-center">
                    <Award className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-black text-slate-900">
                    NARASSA<span className="text-[#1E7F3B]">.id</span>
                  </span>
                </div>
                <p className="text-[10px] font-bold tracking-[0.25em] sm:tracking-[0.3em] text-slate-400 uppercase">
                  Sertifikat Keikutsertaan
                </p>
                <p className="text-xs text-slate-500">Diberikan kepada:</p>
                <p className="text-lg sm:text-xl font-black text-slate-900">{toTitleCase(cert.recipientName)}</p>
                <div className="h-px bg-slate-200" />
                <p className="text-xs text-slate-600 italic">atas keikutsertaan dalam kegiatan:</p>
                <p className="text-sm font-bold text-[#1E7F3B] leading-snug">
                  &ldquo;{cert.activityTitle}&rdquo;
                </p>
                <p className="text-[10px] text-slate-400">
                  {cert.organizer} · {cert.dateIssued}
                </p>
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-[9px] text-slate-400 uppercase font-bold">ID Sertifikat</p>
                  <p className="text-[10px] font-mono text-slate-600">{cert.id}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
