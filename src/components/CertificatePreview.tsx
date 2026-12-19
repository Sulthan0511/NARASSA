"use client";

import { useEffect, useState } from "react";
import { X, Award, Download, ShieldCheck, Loader2 } from "lucide-react";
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

function getVerifyUrl(verificationCode: string) {
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://narassa.id";
  return `${origin}/certificates/verify?code=${encodeURIComponent(verificationCode)}`;
}

export async function downloadCertificatePdf(cert: Cert) {
  const [{ jsPDF }, QRCode] = await Promise.all([
    import("jspdf"),
    import("qrcode").then((m) => m.default),
  ]);

  const verifyUrl = getVerifyUrl(cert.verificationCode);
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 320,
    margin: 1,
    color: { dark: "#142818", light: "#FFFFFF" },
  });

  // Landscape A4: 297mm x 210mm
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const w = 297;
  const h = 210;

  // Background
  doc.setFillColor(252, 253, 252);
  doc.rect(0, 0, w, h, "F");

  // Outer decorative border
  doc.setDrawColor(20, 40, 24);
  doc.setLineWidth(3);
  doc.rect(8, 8, w - 16, h - 16);

  // Inner border
  doc.setDrawColor(30, 127, 59);
  doc.setLineWidth(0.6);
  doc.rect(12.5, 12.5, w - 25, h - 25);

  // Top green accent bar
  doc.setFillColor(20, 40, 24);
  doc.rect(12.5, 12.5, w - 25, 3.5, "F");

  // Brand Title
  doc.setTextColor(20, 40, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("NARASSA.id", w / 2, 33, { align: "center" });

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("SERTIFIKAT KEIKUTSERTAAN RELAWAN", w / 2, 42, { align: "center" });

  // Recipient
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Diberikan kepada:", w / 2, 58, { align: "center" });

  doc.setTextColor(17, 24, 19);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(cert.recipientName, w / 2, 72, { align: "center" });

  // Divider
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.line(60, 79, w - 60, 79);

  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(11);
  doc.text("atas keikutsertaan dan dedikasinya dalam kegiatan:", w / 2, 89, { align: "center" });

  // Activity Title (wrapped cleanly)
  doc.setTextColor(30, 127, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(`"${cert.activityTitle}"`, 210);
  doc.text(titleLines, w / 2, 99, { align: "center" });

  const metaY = Math.min(126, 99 + titleLines.length * 7 + 10);

  // 3 Metadata Columns
  const cols = [
    { label: "PERAN", value: cert.role, x: 75 },
    { label: "JAM KONTRIBUSI", value: `${cert.hoursCount} Jam`, x: 148.5 },
    { label: "TANGGAL TERBIT", value: cert.dateIssued, x: 222 },
  ];
  for (const c of cols) {
    doc.setTextColor(148, 163, 184);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(c.label, c.x, metaY, { align: "center" });

    doc.setTextColor(30, 41, 59);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(c.value, c.x, metaY + 6.5, { align: "center" });
  }

  // Organizer
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(`Penyelenggara: ${cert.organizer}`, w / 2, metaY + 18, { align: "center" });

  // Footer Divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(24, 155, w - 24, 155);

  // Footer Left: Certificate ID & Verification Code
  doc.setTextColor(148, 163, 184);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("ID SERTIFIKAT", 24, 166);
  doc.setTextColor(51, 65, 85);
  doc.setFont("courier", "bold");
  doc.setFontSize(10.5);
  doc.text(cert.id, 24, 172);

  doc.setTextColor(148, 163, 184);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("KODE VERIFIKASI RESMI", 24, 182);
  doc.setTextColor(30, 127, 59);
  doc.setFont("courier", "bold");
  doc.setFontSize(10.5);
  doc.text(cert.verificationCode, 24, 188);

  // Footer Right: Dedicated QR Code Space for Official Verification
  const qrBoxX = w - 60;
  const qrBoxY = 159;
  const qrBoxW = 36;
  const qrBoxH = 34;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 2, 2, "FD");

  doc.addImage(qrDataUrl, "PNG", qrBoxX + 6, qrBoxY + 2.5, 24, 24);

  doc.setTextColor(20, 40, 24);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.text("SCAN VERIFIKASI RESMI", qrBoxX + qrBoxW / 2, qrBoxY + 30.5, { align: "center" });

  doc.save(`Sertifikat-NARASSA-${cert.id}.pdf`);
  toast("Sertifikat PDF berhasil diunduh.");
}

export default function CertificatePreview({ cert }: { cert: Cert }) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    if (!open || qrDataUrl) return;
    let active = true;
    (async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        const url = await QRCode.toDataURL(getVerifyUrl(cert.verificationCode), {
          width: 220,
          margin: 1,
          color: { dark: "#142818", light: "#FFFFFF" },
        });
        if (active) setQrDataUrl(url);
      } catch {
        /* abaikan */
      }
    })();
    return () => {
      active = false;
    };
  }, [open, qrDataUrl, cert.verificationCode]);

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
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-3 sm:p-4 space-y-3 shadow-2xl max-h-[92vh] overflow-y-auto">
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

            {/* SERTIFIKAT */}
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
              <p className="text-lg sm:text-xl font-black text-slate-900">{cert.recipientName}</p>
              <div className="h-px bg-slate-200" />
              <p className="text-xs text-slate-600 italic">atas keikutsertaan dalam kegiatan:</p>
              <p className="text-sm font-bold text-[#1E7F3B] leading-snug">
                &ldquo;{cert.activityTitle}&rdquo;
              </p>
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

              {/* Footer dengan Space QR Code Resmi */}
              <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end gap-4 pt-4 border-t border-slate-200">
                <div className="text-center sm:text-left space-y-2">
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase font-bold">ID Sertifikat</p>
                    <p className="text-[10px] font-mono text-slate-600">{cert.id}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase font-bold">Kode Verifikasi</p>
                    <p className="text-[10px] font-mono text-[#1E7F3B] font-bold">
                      {cert.verificationCode}
                    </p>
                  </div>
                </div>

                {/* Space QR Code Sertifikat */}
                <div className="bg-white border border-slate-200 rounded-xl p-2 flex flex-col items-center gap-1 shadow-2xs shrink-0">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={`QR Verifikasi ${cert.verificationCode}`}
                      className="w-20 h-20 object-contain"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-slate-100 rounded animate-pulse" />
                  )}
                  <span className="text-[8px] font-extrabold text-[#142818] uppercase tracking-wider flex items-center gap-0.5">
                    <ShieldCheck className="w-2.5 h-2.5 text-[#1E7F3B]" /> Verifikasi Resmi
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
