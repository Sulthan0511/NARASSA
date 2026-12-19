"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Upload,
  Copy,
  Check,
  Download,
  Trash2,
} from "lucide-react";
import { api, toast } from "@/lib/client";
import { formatRupiah } from "@/lib/format";
import type { Activity, Application } from "@/lib/types";

export default function RegisterButton({
  item,
  className = "w-full py-3 bg-brand hover:bg-brand-dark text-white font-extrabold text-sm rounded-full transition shadow-sm",
  label = "Daftar Sekarang",
  applicationStatus,
}: {
  item: Activity;
  className?: string;
  label?: string;
  applicationStatus?: Application["status"];
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"form" | "qris_upload" | "success">("form");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [motivation, setMotivation] = useState("");
  const [proofImage, setProofImage] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const fee = item.fee ?? 0;
  const isPaid = fee > 0;

  const handleRegisterClick = async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch("/api/auth/me");
      const d = await res.json();
      if (!d.user) {
        router.push(`/auth/login?next=/activity/${item.id}`);
        return;
      }
      if (d.user.role === "admin") {
        toast("Akun admin tidak dapat mendaftar sebagai relawan.", "error");
        return;
      }
      setName(d.user.name || "");
      const rawPhone = (d.user.phone || "").replace(/^\+?62/, "").replace(/^0/, "");
      setPhone(rawPhone);
      setProofImage("");
      setStep("form");
      setDone(false);
      setOpen(true);
    } catch {
      router.push(`/auth/login?next=/activity/${item.id}`);
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return toast("File bukti transfer harus berupa gambar.", "error");
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_SIZE = 1200;
        let width = img.width;
        let height = img.height;
        if (width > height && width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        } else if (height >= width && height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          setProofImage(canvas.toDataURL("image/jpeg", 0.75));
          toast("Bukti pembayaran berhasil dipilih.");
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const copyAmount = () => {
    navigator.clipboard.writeText(String(fee));
    setCopied(true);
    toast("Nominal berhasil disalin!");
    setTimeout(() => setCopied(false), 2000);
  };

  const submitRegistration = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim()) return toast("Mohon isi nama lengkap Anda.", "error");
    if (!phone.trim()) return toast("Mohon isi nomor WhatsApp aktif Anda.", "error");
    if (!motivation.trim()) {
      return toast("Mohon isi motivasi keikutsertaan Anda.", "error");
    }

    if (isPaid && step === "form") {
      setStep("qris_upload");
      return;
    }

    if (isPaid && !proofImage) {
      return toast("Silakan unggah foto/screenshot bukti pembayaran QRIS terlebih dahulu.", "error");
    }

    setBusy(true);
    try {
      const formattedPhone = phone.startsWith("0") ? phone : `0${phone}`;
      await api(`/api/activities/${item.id}/register`, {
        body: {
          phone: formattedPhone,
          motivation,
          ...(isPaid ? { paymentProof: proofImage } : {}),
        },
      });

      try {
        const raw = localStorage.getItem("narassa_my_activities");
        const ids: string[] = raw ? JSON.parse(raw) : [];
        if (!ids.includes(item.id)) {
          ids.push(item.id);
          localStorage.setItem("narassa_my_activities", JSON.stringify(ids));
        }
      } catch {}

      setDone(true);
      setStep("success");
      toast(
        isPaid
          ? "Pendaftaran & bukti pembayaran dikirim! Menunggu verifikasi admin."
          : "Pendaftaran relawan berhasil dikirim! Cek email Anda untuk konfirmasi."
      );
      router.refresh();
    } catch (err: any) {
      if (err.message?.includes("login")) {
        setOpen(false);
        router.push(`/auth/login?next=/activity/${item.id}`);
      }
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const full = item.registered >= item.quota;
  const isAccepted = applicationStatus === "Diterima";
  const isPendingApp = applicationStatus === "Menunggu" || done;
  const isRegistered = isAccepted || isPendingApp;
  const buttonDisabled = full || checkingAuth || isRegistered;
  const buttonText = checkingAuth
    ? "Memeriksa Sesi..."
    : isAccepted
    ? "Terdaftar"
    : isPendingApp
    ? "Menunggu"
    : full
    ? "Kuota Penuh"
    : label;

  return (
    <>
      <button
        onClick={handleRegisterClick}
        disabled={buttonDisabled}
        className={`${className} ${
          isAccepted
            ? "!bg-emerald-50 !bg-none !text-[#1E7F3B] border border-emerald-200 !cursor-default opacity-100"
            : isPendingApp
            ? "!bg-amber-50 !bg-none !text-amber-800 border border-amber-200 !cursor-default opacity-100"
            : buttonDisabled
            ? "opacity-50 cursor-not-allowed"
            : ""
        }`}
      >
        {buttonText}
      </button>

      {open && (
        <div className="fixed inset-0 z-[120] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-4 border border-slate-100 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => (step === "qris_upload" ? setStep("form") : setOpen(false))}
                  className="p-1 text-slate-500 hover:text-slate-800 transition"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h3 className="text-base font-extrabold text-slate-900">
                  {step === "qris_upload"
                    ? "Pembayaran QRIS & Bukti Bayar"
                    : "Pendaftaran Kegiatan Relawan"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {step === "success" || done ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-extrabold text-slate-900">
                    Pendaftaran Berhasil Terkirim!
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                    Terima kasih telah bergabung. Pendaftaran Anda untuk kegiatan{" "}
                    <strong className="text-slate-800">"{item.title}"</strong> telah kami terima. Detail informasi dan tiket kegiatan telah dikirimkan ke email Anda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-full transition shadow-sm"
                >
                  Tutup &amp; Selesai
                </button>
              </div>
            ) : step === "qris_upload" ? (
              <div className="space-y-4">
                <div className="p-3 bg-brand-soft border border-brand-light rounded-2xl flex items-center justify-between text-xs">
                  <div>
                    <p className="text-[11px] text-slate-500 font-medium">Total Biaya Partisipasi:</p>
                    <p className="text-base font-black text-brand-dark">{formatRupiah(fee)}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white text-[#1E7F3B] border border-emerald-200">
                    QRIS Resmi
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 text-center space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200 text-left">
                    <div>
                      <p className="text-xs font-black text-slate-900">QRIS NARASSA</p>
                      <p className="text-[10px] text-slate-500">NMID: ID1020030040050</p>
                    </div>
                  </div>

                  <div className="inline-block p-2.5 bg-white rounded-2xl shadow-sm border border-slate-200">
                    <img
                      src="/qris.png"
                      alt="QRIS Resmi NARASSA"
                      className="w-52 h-52 mx-auto rounded-xl object-contain"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <a
                      href="/qris.png"
                      download="QRIS-NARASSA.png"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-xs font-bold text-slate-700 transition shadow-2xs"
                      onClick={() => toast("QRIS berhasil diunduh.")}
                    >
                      <Download className="w-3.5 h-3.5 text-brand" /> Unduh QRIS
                    </a>
                    <button
                      type="button"
                      onClick={copyAmount}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-xs font-bold text-slate-700 transition shadow-2xs cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copied ? "Nominal Tersalin" : "Salin Nominal"}
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Scan QRIS di atas melalui m-Banking atau E-Wallet, lalu unggah bukti pembayaran Anda di bawah ini.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                    <span>Unggah Bukti Pembayaran (Screenshot/Struk) *</span>
                    <span className="text-[10px] text-slate-400">Wajib diisi</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {proofImage ? (
                    <div className="relative border-2 border-dashed border-emerald-400 bg-emerald-50/40 rounded-2xl p-3 text-center space-y-2">
                      <img
                        src={proofImage}
                        alt="Pratinjau Bukti Pembayaran"
                        className="max-h-48 mx-auto rounded-xl object-contain border border-slate-200 shadow-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setProofImage("");
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus &amp; Pilih Ulang
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-6 border-2 border-dashed border-slate-300 hover:border-[#1E7F3B] rounded-2xl flex flex-col items-center justify-center gap-1.5 text-slate-500 hover:text-[#1E7F3B] transition cursor-pointer bg-slate-50/50"
                    >
                      <Upload className="w-6 h-6" />
                      <span className="text-xs font-bold">Pilih Screenshot / Foto Struk</span>
                      <span className="text-[10px] text-slate-400">Format JPG, PNG, WebP</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busy || !proofImage}
                  onClick={() => void submitRegistration()}
                  className="w-full py-3.5 bg-brand hover:bg-brand-dark disabled:opacity-50 text-white font-extrabold text-sm rounded-full transition shadow-md cursor-pointer"
                >
                  {busy ? "Mengirim Pendaftaran..." : "Kirim Pendaftaran & Bukti Bayar"}
                </button>
              </div>
            ) : (
              <form onSubmit={submitRegistration} className="space-y-4">
                {(item.fee ?? 0) > 0 && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-700">Biaya Partisipasi</span>
                    <span className="font-black text-[#1E7F3B] text-sm">{formatRupiah(item.fee!)}</span>
                  </div>
                )}
                {/* Mini Card Kegiatan */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-slate-900 line-clamp-1 leading-snug">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                      {item.organizer} · {item.location}
                    </p>
                  </div>
                </div>

                {/* Data Diri Peserta */}
                <div className="space-y-3">
                  <p className="text-xs font-extrabold text-slate-900">Data Diri Peserta Relawan</p>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama Lengkap Anda"
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Nomor WhatsApp
                    </label>
                    <div className="flex border border-slate-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-brand bg-white">
                      <span className="px-3 py-2.5 bg-slate-50 border-r border-slate-200 text-xs font-bold text-slate-600 flex items-center">
                        +62
                      </span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                        placeholder="81234567890"
                        className="w-full px-3 py-2.5 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Motivasi &amp; Alasan Bergabung
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      placeholder="Ceritakan alasan dan keahlian yang ingin Anda kontribusikan..."
                      className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand"
                    />
                  </div>

                  {/* Warning Box Ala Peduly */}
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                      <strong>Perhatian:</strong> Pastikan nomor WhatsApp yang Anda masukkan sudah benar dan aktif agar admin dapat menghubungi Anda untuk koordinasi grup.
                    </p>
                  </div>
                </div>

                {/* Ringkasan Biaya */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Biaya Pendaftaran Relawan</span>
                    <span className="font-bold text-emerald-600">
                      {isPaid ? formatRupiah(fee) : "Gratis (Rp0)"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-extrabold pt-1">
                    <span>Total Biaya Partisipasi</span>
                    <span className="text-brand-dark text-sm">
                      {isPaid ? formatRupiah(fee) : "Rp0"}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 bg-brand hover:bg-brand-dark disabled:opacity-50 text-white font-extrabold text-sm rounded-full transition shadow-md inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {busy ? (
                    "Memproses Pendaftaran..."
                  ) : isPaid ? (
                    <>
                      <span>Lanjut ke Pembayaran QRIS</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : (
                    "Daftar Sekarang"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
