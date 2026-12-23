"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Award,
  Users,
  Plus,
  Wallet,
  Check,
  X,
  CalendarDays,
  Pencil,
  Trash2,
  CircleDollarSign,
  QrCode,
  ShieldCheck,
  Eye,
  ZoomIn,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Phone,
  Mail,
  HeartHandshake,
  Clock,
  Newspaper,
  Images,
  Camera,
  CameraOff,
  ScanLine,
  Star,
} from "lucide-react";
import { uploadActivityImage, uploadImageFile } from "@/lib/activity-upload";
import { ACTIVITY_CATEGORIES, DONATION_CATEGORIES } from "@/lib/constants";
import { formatRupiah, formatDateId } from "@/lib/format";
import { api, toast } from "@/lib/client";
import { isPending } from "@/lib/payment";
import type { BlogPost, GalleryItem } from "@/lib/types";
import AdminDonationDashboard from "./AdminDonationDashboard";

/** Data kegiatan yang dikirim dari halaman /admin (src/app/admin/page.tsx). */
export interface ActivityRow {
  id: string;
  title: string;
  category: string;
  type: string;
  location: string;
  date: string;
  deadline: string;
  quota: number;
  registered: number;
  fee?: number;
  driveUrl?: string;
  description: string;
  absenCode?: string;
  image?: string;
}

/** Ringkasan program donasi untuk tabel admin (src/app/admin/page.tsx). */
export interface DonationRow {
  id: string;
  title: string;
  category: string;
  organizer: string;
  target: number;
  collected: number;
  donorsCount: number;
  endDate: string;
  urgent: boolean;
  verified: boolean;
  description: string;
  image?: string;
}

interface Initial {
  applications: any[];
  txs: any[];
  certificates: any[];
  users: any[];
  activities: ActivityRow[];
  donations: DonationRow[];
  attendance: {
    id: string;
    userId?: string;
    activityId: string | null;
    name: string;
    volunteerId: string;
    checkInAt: string;
  }[];
  blog: BlogPost[];
  gallery: GalleryItem[];
}

const TABS = [
  { key: "verify", label: "Verifikasi Donasi", icon: ShieldCheck },
  { key: "applications", label: "Kandidat Relawan", icon: FileText },
  { key: "activities", label: "Kegiatan Relawan", icon: CalendarDays },
  { key: "donations", label: "Program Donasi", icon: CircleDollarSign },
  { key: "blog", label: "Berita & Isu", icon: Newspaper },
  { key: "gallery", label: "Dokumentasi", icon: Images },
  { key: "certificates", label: "Terbitkan Sertifikat", icon: Award },
  { key: "txs", label: "Riwayat Transaksi", icon: Wallet },
  { key: "users", label: "Pengguna", icon: Users },
];

const statusChip = (s: string) =>
  s === "Diterima" || s === "Disetujui"
    ? "bg-emerald-100 text-emerald-800"
    : s === "Ditolak"
    ? "bg-red-100 text-red-800"
    : "bg-amber-100 text-amber-800";

export default function AdminPanel({
  initial,
  fixedTab,
}: {
  initial: Initial;
  fixedTab?: string;
}) {
  const [tab, setTab] = useState(fixedTab || "verify");
  const [previewProof, setPreviewProof] = useState<any | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [showDon, setShowDon] = useState(false);
  const [editDonId, setEditDonId] = useState<string | null>(null);
  const [newDon, setNewDon] = useState({
    title: "",
    category: "Sosial",
    organizer: "Tim Admin NARASSA",
    target: 10000000,
    endDate: "",
    description: "",
    image: "",
    urgent: false,
    verified: true,
  });
  const [showQr, setShowQr] = useState<ActivityRow | null>(null);
  const [scanCodeInput, setScanCodeInput] = useState("");
  const [scanCamOn, setScanCamOn] = useState(false);
  const [scanningTicket, setScanningTicket] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const adminScannerRef = useRef<any>(null);
  const scanLockRef = useRef(false);
  const [liveAttendees, setLiveAttendees] = useState<
    { id: string; userId: string; name: string; volunteerId: string; avatar?: string; checkInAt: string }[] | null
  >(null);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userProfileTab, setUserProfileTab] = useState<"activities" | "donations">("activities");
  const [showParticipantsAct, setShowParticipantsAct] = useState<ActivityRow | null>(null);
  const [previewAppProof, setPreviewAppProof] = useState<any | null>(null);
  const [showBlog, setShowBlog] = useState(false);
  const [editBlogId, setEditBlogId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: "",
    category: "Kabar Kegiatan",
    author: "Tim Editorial NARASSA",
    excerpt: "",
    content: "",
    image: "",
  });
  const [blogPhoto, setBlogPhoto] = useState<File | null>(null);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [editGalleryId, setEditGalleryId] = useState<string | null>(null);
  const [galleryForm, setGalleryForm] = useState({
    title: "",
    caption: "",
    category: "Kegiatan",
    image: "",
    showInHero: true,
  });
  const [galleryPhoto, setGalleryPhoto] = useState<File | null>(null);
  const [certForm, setCertForm] = useState({ userId: "", activityTitle: "", role: "", hoursCount: 8 });
  const [newAct, setNewAct] = useState({
    title: "",
    category: "Pendidikan",
    location: "",
    type: "On-site",
    date: "",
    deadline: "",
    quota: 20,
    fee: 0,
    driveUrl: "",
    description: "",
    image: "",
  });
  const [activityPhoto, setActivityPhoto] = useState<File | null>(null);
  const [donationPhoto, setDonationPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const run = async (fn: () => Promise<any>, msg: string) => {
    setBusy(true);
    try {
      await fn();
      toast(msg);
      router.refresh();
    } catch (e: any) {
      toast(e.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const field = "w-full p-2.5 mt-1 border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-brand";

  /* ----- Aksi manajemen kegiatan (Jadwal #19) & sertifikat (Jadwal #20) --- */
  const openCreate = () => {
    setEditId(null);
    setNewAct({
      title: "",
      category: "Pendidikan",
      location: "",
      type: "On-site",
      date: "",
      deadline: "",
      quota: 20,
      fee: 0,
      driveUrl: "",
      description: "",
      image: "",
    });
    setActivityPhoto(null);
    setShowAdd(true);
  };

  const openEdit = (a: ActivityRow) => {
    setEditId(a.id);
    setNewAct({
      title: a.title,
      category: a.category,
      location: a.location,
      type: a.type,
      date: a.date,
      deadline: a.deadline,
      quota: a.quota,
      fee: a.fee ?? 0,
      driveUrl: a.driveUrl || "",
      description: a.description,
      image: a.image || "",
    });
    setActivityPhoto(null);
    setShowAdd(true);
  };

  const removeActivity = (a: ActivityRow) => {
    if (!confirm(`Hapus kegiatan "${a.title}"?\n\nPendaftar pada kegiatan ini ikut dihapus.`)) return;
    run(
      () => api(`/api/admin/activities/${a.id}`, { method: "DELETE" }),
      "Kegiatan berhasil dihapus."
    );
  };

  /* --- Program donasi: tambah / ubah / hapus (dibuat khusus oleh admin) --- */
  const openDonCreate = () => {
    setEditDonId(null);
    setNewDon({
      title: "",
      category: "Sosial",
      organizer: "Tim Admin NARASSA",
      target: 10000000,
      endDate: "",
      description: "",
      image: "",
      urgent: false,
      verified: true,
    });
    setDonationPhoto(null);
    setShowDon(true);
  };

  const openDonEdit = (d: DonationRow) => {
    setEditDonId(d.id);
    setNewDon({
      title: d.title,
      category: d.category,
      organizer: d.organizer,
      target: d.target,
      endDate: d.endDate,
      description: d.description,
      image: d.image || "",
      urgent: d.urgent,
      verified: d.verified,
    });
    setDonationPhoto(null);
    setShowDon(true);
  };

  const removeDon = (d: DonationRow) => {
    if (!confirm(`Hapus program donasi "${d.title}"? Riwayat transaksi tetap tersimpan.`)) return;
    run(() => api(`/api/admin/donations/${d.id}`, { method: "DELETE" }), "Program donasi dihapus.");
  };

  /* --- Scanner Tiket Kehadiran Peserta (gaya KAI Access / Konser) --- */
  const stopAdminCam = async () => {
    const scanner = adminScannerRef.current;
    adminScannerRef.current = null;
    try {
      if (scanner) {
        await scanner.stop();
        scanner.clear();
      }
    } catch {
      /* kamera sudah berhenti */
    }
    setScanCamOn(false);
  };

  const openQr = (a: ActivityRow) => {
    void stopAdminCam();
    setLiveAttendees(null);
    setScanCodeInput("");
    setShowQr(a);
  };

  const closeQrModal = () => {
    void stopAdminCam();
    setShowQr(null);
  };

  const submitTicketScan = async (rawTicket: string) => {
    if (!showQr || scanLockRef.current) return;
    const trimmed = rawTicket.trim();
    if (!trimmed) return toast("Masukkan atau scan kode tiket peserta.", "error");
    scanLockRef.current = true;
    setScanningTicket(true);
    try {
      const res = await api<{ attendee: { name: string; activityTitle: string } }>(
        "/api/admin/attendance/scan",
        { body: { ticketCode: trimmed, activityId: showQr.id } }
      );
      toast(`Check-in berhasil: ${res.attendee.name}`);
      setScanCodeInput("");
      await fetchActivityAttendees(showQr.id);
      router.refresh();
    } catch (e: any) {
      toast(e.message || "Gagal memproses tiket.", "error");
    } finally {
      setTimeout(() => {
        scanLockRef.current = false;
      }, 1200);
      setScanningTicket(false);
    }
  };

  const startAdminCam = async () => {
    if (scanCamOn || !showQr) return;
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("admin-ticket-qr-region", { verbose: false });
      adminScannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 210, height: 210 } },
        (decoded) => {
          void submitTicketScan(decoded);
        },
        () => {}
      );
      setScanCamOn(true);
    } catch (e: any) {
      adminScannerRef.current = null;
      const detail = e instanceof Error ? e.message : "Izin kamera belum diberikan";
      toast(`Kamera tidak dapat diaktifkan (${detail}). Gunakan input kode manual.`, "error");
    }
  };

  const fetchActivityAttendees = async (actId: string, silent = false) => {
    if (!silent) setLoadingAttendees(true);
    try {
      const res = await fetch(`/api/attendance?activityId=${encodeURIComponent(actId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.attendees)) {
          setLiveAttendees(data.attendees);
        }
      }
    } catch {
      /* abaikan error polling sementara */
    } finally {
      if (!silent) setLoadingAttendees(false);
    }
  };

  useEffect(() => {
    if (!showQr) {
      void stopAdminCam();
      return;
    }
    void fetchActivityAttendees(showQr.id);
    const timer = setInterval(() => {
      void fetchActivityAttendees(showQr.id, true);
    }, 4000);
    return () => {
      clearInterval(timer);
      void stopAdminCam();
    };
  }, [showQr?.id]);

  const openUserProfile = (userId: string) => {
    setUserProfileTab("activities");
    setSelectedUserId(userId);
  };

  const openBlogCreate = () => {
    setEditBlogId(null);
    setBlogForm({
      title: "",
      category: "Kabar Kegiatan",
      author: "Tim Editorial NARASSA",
      excerpt: "",
      content: "",
      image: "",
    });
    setBlogPhoto(null);
    setShowBlog(true);
  };

  const openBlogEdit = (p: BlogPost) => {
    setEditBlogId(p.id);
    setBlogForm({
      title: p.title,
      category: p.category,
      author: p.author,
      excerpt: p.excerpt,
      content: p.content,
      image: p.image,
    });
    setBlogPhoto(null);
    setShowBlog(true);
  };

  const removeBlog = (p: BlogPost) => {
    if (!confirm(`Hapus berita "${p.title}"?`)) return;
    run(() => api(`/api/admin/blog/${p.id}`, { method: "DELETE" }), "Berita dihapus.");
  };

  const openGalleryCreate = () => {
    setEditGalleryId(null);
    setGalleryForm({
      title: "",
      caption: "",
      category: "Kegiatan",
      image: "",
      showInHero: true,
    });
    setGalleryPhoto(null);
    setShowGalleryModal(true);
  };

  const openGalleryEdit = (g: GalleryItem) => {
    setEditGalleryId(g.id);
    setGalleryForm({
      title: g.title || "",
      caption: g.caption || "",
      category: g.category || "Kegiatan",
      image: g.image,
      showInHero: Boolean(g.showInHero),
    });
    setGalleryPhoto(null);
    setShowGalleryModal(true);
  };

  const removeGallery = (g: GalleryItem) => {
    if (!confirm(`Hapus foto galeri "${g.title}"?`)) return;
    run(
      () => api(`/api/admin/gallery?id=${encodeURIComponent(g.id)}`, { method: "DELETE" }),
      "Foto galeri dihapus."
    );
  };

  const removeCertificate = (c: any) => {
    if (!confirm(`Cabut sertifikat ${c.id} milik ${c.recipientName}?`)) return;
    run(
      () => api(`/api/admin/certificates/${c.id}`, { method: "DELETE" }),
      "Sertifikat berhasil dicabut."
    );
  };

  return (
    <div className="space-y-6">
      {!fixedTab && (
        <AdminDonationDashboard
          txs={initial.txs}
          donations={initial.donations}
          onNavigateToVerify={() => {
            setTab("verify");
            document.getElementById("admin-management-tabs")?.scrollIntoView({ behavior: "smooth" });
          }}
        />
      )}

      {/* ============================================================== */}
      {/* 2. TAB-TAB PENGELOLAAN                                          */}
      {/* ============================================================== */}
      <div id="admin-management-tabs" className="space-y-4">
        {!fixedTab ? (
          <div className="flex items-center justify-between gap-3 bg-white p-2.5 rounded-2xl border border-slate-200/80 shadow-2xs">
            {/* Slider Tab Bar dengan Overflow Horizontal Mulus */}
            <div className="flex-1 overflow-x-auto no-scrollbar scroll-smooth flex items-center gap-1.5 py-0.5">
              {TABS.map((t) => {
                const active = tab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition shrink-0 whitespace-nowrap cursor-pointer select-none ${
                      active
                        ? "bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white shadow-xs"
                        : "bg-slate-50 border border-slate-200/60 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <t.icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tombol Terbitkan Kegiatan di Sisi Kanan Tab */}
            <button
              onClick={openCreate}
              className="shrink-0 px-4 py-2 bg-[#142818] hover:bg-[#1E7F3B] text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Terbitkan Kegiatan</span>
              <span className="sm:hidden">Tambah</span>
            </button>
          </div>
        ) : fixedTab === "activities" ? (
          <div className="flex justify-start">
            <button
              onClick={openCreate}
              className="px-4 py-2.5 bg-[#142818] hover:bg-[#1E7F3B] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Terbitkan Kegiatan
            </button>
          </div>
        ) : null}

      {/* KANDIDAT */}
      {tab === "applications" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Nama Pelamar</th>
                  <th className="py-3 px-4">Kegiatan Dituju</th>
                  <th className="py-3 px-4">Tgl Daftar</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Verifikasi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initial.applications
                  .filter((c) => c.status === "Menunggu")
                  .map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <button
                        type="button"
                        onClick={() => openUserProfile(c.userId)}
                        className="text-left hover:text-[#1E7F3B] transition cursor-pointer group"
                      >
                        <span className="group-hover:underline">{c.name}</span>
                        <span className="block text-[10px] text-slate-400 font-normal">{c.email}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 max-w-[220px]">
                      <p>{c.activityTitle}</p>
                      {(c.fee ?? 0) > 0 && (
                        <span className="inline-block mt-1 text-[10px] font-bold text-[#1E7F3B] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          Berbayar: {formatRupiah(c.fee)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{c.appliedDate}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${statusChip(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {c.paymentProof && (
                          <button
                            type="button"
                            onClick={() => setPreviewAppProof(c)}
                            className="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded text-[10px] flex items-center gap-1 cursor-pointer border border-blue-200"
                            title="Lihat bukti pembayaran QRIS"
                          >
                            <ZoomIn className="w-3 h-3" /> Bukti Bayar
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openUserProfile(c.userId)}
                          className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded text-[10px] flex items-center gap-1 cursor-pointer"
                          title="Lihat profil & riwayat user"
                        >
                          <Eye className="w-3 h-3" /> Profil
                        </button>
                        <button
                          disabled={busy}
                          onClick={() =>
                            run(
                              () => api(`/api/admin/applications/${c.id}`, { method: "PATCH", body: { status: "Diterima" } }),
                              "Pendaftar disetujui."
                            )
                          }
                          className="px-2 py-1 bg-emerald-600 text-white font-bold rounded text-[10px] flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Setujui
                        </button>
                        <button
                          disabled={busy}
                          onClick={() =>
                            run(
                              () => api(`/api/admin/applications/${c.id}`, { method: "PATCH", body: { status: "Ditolak" } }),
                              "Pendaftar ditolak."
                            )
                          }
                          className="px-2 py-1 bg-red-600 text-white font-bold rounded text-[10px] flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Tolak
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {initial.applications.filter((c) => c.status === "Menunggu").length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada kandidat yang menunggu verifikasi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KEGIATAN RELAWAN — manajemen (Jadwal fitur #19) */}
      {tab === "activities" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Judul Kegiatan</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Pelaksanaan</th>
                  <th className="py-3 px-4">Batas Daftar</th>
                  <th className="py-3 px-4">Terdaftar</th>
                  <th className="py-3 px-4 text-right">Kendali</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initial.activities.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-400">
                      Belum ada kegiatan.
                    </td>
                  </tr>
                )}
                {initial.activities.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900 max-w-[260px] line-clamp-2">{a.title}</p>
                      <p className="text-[10px] text-slate-400">
                        {a.location} ·{" "}
                        <span className={(a.fee ?? 0) > 0 ? "text-[#1E7F3B] font-bold" : ""}>
                          {(a.fee ?? 0) > 0 ? formatRupiah(a.fee!) : "Gratis"}
                        </span>
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[10px] font-bold text-brand-dark bg-brand-light px-2 py-0.5 rounded uppercase">
                        {a.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{a.type}</td>
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{a.date}</td>
                    <td className="py-3 px-4 text-red-600 font-semibold whitespace-nowrap">
                      {a.deadline}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => setShowParticipantsAct(a)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-[#1E7F3B] transition cursor-pointer"
                        title="Lihat daftar peserta terdaftar"
                      >
                        <Users className="w-3 h-3" />
                        <span className="font-bold text-slate-800">{a.registered}</span>
                        <span className="text-slate-400">/{a.quota}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(a)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-slate-100 hover:bg-brand-light hover:text-brand-dark text-slate-700"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Ubah
                        </button>
                        <button
                          onClick={() => openQr(a)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-brand-light text-brand-dark hover:bg-brand hover:text-white cursor-pointer"
                        >
                          <ScanLine className="w-3.5 h-3.5" /> Scan Tiket
                        </button>
                        <button
                          onClick={() => removeActivity(a)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-red-50 text-red-600 border border-red-100 hover:bg-red-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROGRAM DONASI - hanya admin yang membuat & mengelola */}
      {tab === "donations" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            
            <button
              onClick={openDonCreate}
              className="px-3.5 py-2 bg-brand hover:bg-brand-dark text-white rounded-lg text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Program Donasi
            </button>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Judul Program</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Terkumpul</th>
                    <th className="py-3 px-4">Batas</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Kendali</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {initial.donations.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-slate-400">
                        Belum ada program donasi.
                      </td>
                    </tr>
                  )}
                  {initial.donations.map((d) => {
                    const pct = Math.min(100, Math.round((d.collected / Math.max(1, d.target)) * 100));
                    return (
                      <tr key={d.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 max-w-[260px] line-clamp-2">{d.title}</p>
                          <p className="text-[10px] text-slate-400">{d.organizer}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-[10px] font-bold text-brand-dark bg-brand-light px-2 py-0.5 rounded uppercase">
                            {d.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{formatRupiah(d.target)}</td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-brand-dark">{formatRupiah(d.collected)}</span>
                          <span className="text-slate-400"> ({pct}%)</span>
                        </td>
                        <td className="py-3 px-4 text-red-600 font-semibold whitespace-nowrap">{d.endDate}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              d.urgent
                                ? "bg-red-100 text-red-700"
                                : d.verified
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {d.urgent ? "Mendesak" : d.verified ? "Tayang" : "Draft"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end gap-1.5">
                            <button
                              onClick={() => openDonEdit(d)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-slate-100 hover:bg-brand-light hover:text-brand-dark text-slate-700"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Ubah
                            </button>
                            <button
                              onClick={() => removeDon(d)}
                              className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-red-50 text-red-600 border border-red-100 hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* BERITA & ISU (CRUD) */}
      {tab === "blog" && (
        <div className="space-y-3">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <button
              type="button"
              onClick={openBlogCreate}
              className="px-3.5 py-2 bg-[#1E7F3B] hover:bg-[#142818] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tulis Berita
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Artikel</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Penulis</th>
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4 text-right">Kendali</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {initial.blog.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {p.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.image}
                              alt={p.title}
                              className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 max-w-[260px] truncate">{p.title}</p>
                            <p className="text-[10px] text-slate-400 max-w-[260px] truncate">{p.excerpt}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[10px] font-bold bg-emerald-50 text-[#1E7F3B] px-2 py-0.5 rounded">
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{p.author}</td>
                      <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{p.createdAt}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openBlogEdit(p)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-slate-100 hover:bg-brand-light hover:text-brand-dark text-slate-700 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBlog(p)}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-bold bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {initial.blog.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        Belum ada berita. Klik &ldquo;Tulis Berita&rdquo; untuk membuat artikel baru.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* GALERI & HERO SLIDER (CRUD) */}
      {tab === "gallery" && (
        <div className="space-y-3">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <p className="text-xs text-slate-500">
              Kelola foto dokumentasi di landing page. Foto yang ditandai <strong>Hero Slider</strong> otomatis tampil pada slider utama.
            </p>
            <button
              type="button"
              onClick={openGalleryCreate}
              className="px-3.5 py-2 bg-[#1E7F3B] hover:bg-[#142818] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Foto Galeri
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {initial.gallery.map((g) => (
              <div
                key={g.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs flex flex-col"
              >
                <div className="relative h-44 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.image} alt={g.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 text-[10px] font-bold bg-white/90 text-[#142818] px-2.5 py-0.5 rounded-full">
                    {g.category}
                  </span>
                  {g.showInHero && (
                    <span className="absolute top-2.5 right-2.5 text-[10px] font-bold bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                      <Star className="w-3 h-3" /> Hero Slider
                    </span>
                  )}
                </div>
                <div className="p-4 space-y-2 flex-1 flex flex-col">
                  <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{g.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 flex-1">{g.caption || "-"}</p>
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => openGalleryEdit(g)}
                      className="flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-brand-light hover:text-brand-dark text-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => removeGallery(g)}
                      className="flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VERIFIKASI DONASI - admin mengecek bukti transfer */}
      {tab === "verify" && (
        <div className="space-y-4">
          
          {initial.txs.filter(isPending).length === 0 && (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <p className="font-extrabold text-sm text-slate-800">Semua Donasi Telah Diverifikasi</p>
              <p className="text-xs text-slate-400">Tidak ada bukti donasi yang tertunda saat ini.</p>
            </div>
          )}

          {initial.txs
            .filter(isPending)
            .map((t) => (
              <div
                key={t.id}
                className="bg-white border border-slate-200 hover:border-teal-300 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs transition"
              >
                <div className="flex items-start gap-4 min-w-0">
                  {t.bukti ? (
                    <button
                      type="button"
                      onClick={() => setPreviewProof(t)}
                      className="group relative w-20 h-20 sm:w-28 sm:h-28 shrink-0 rounded-xl overflow-hidden border border-slate-200 shadow-2xs bg-slate-50 cursor-pointer"
                      title="Klik untuk memperbesar bukti"
                    >
                      <img
                        src={t.bukti}
                        alt="Bukti pembayaran"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                      />
                      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-white text-[11px] font-bold gap-1">
                        <ZoomIn className="w-4 h-4" /> Perbesar
                      </div>
                    </button>
                  ) : (
                    <div className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center text-[10px] text-slate-400 text-center p-2">
                      <span>Tidak Ada Bukti Foto</span>
                    </div>
                  )}

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 text-base">{t.donorName}</h3>
                      <span className="font-black text-teal-800 text-base">{formatRupiah(t.amount)}</span>
                         </div>

                    <p className="text-xs text-slate-700 font-bold">
                      Program: {initial.donations.find((d) => d.id === t.donationId)?.title || "Program donasi"}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>Metode: <strong className="text-slate-800 font-mono">{t.method}</strong></span>
                      <span>•</span>
                      <span>Tanggal: <strong className="text-slate-800">{t.createdAt}</strong></span>
                      {t.reference && (
                        <>
                          <span>•</span>
                          <span>Ref: <strong className="text-slate-800 font-mono">{t.reference}</strong></span>
                        </>
                      )}
                      {t.donorEmail && (
                        <>
                          <span>•</span>
                          <span>Email: <strong className="text-slate-800">{t.donorEmail}</strong></span>
                        </>
                      )}
                      {t.donorPhone && (
                        <>
                          <span>•</span>
                          <span>WA: <strong className="text-slate-800">{t.donorPhone}</strong></span>
                        </>
                      )}
                    </div>

                    {t.note && (
                      <p className="text-xs italic text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-1">
                        "{t.note}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap sm:flex-nowrap gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  {t.bukti && (
                    <button
                      type="button"
                      onClick={() => setPreviewProof(t)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
                    >
                      <Eye className="w-3.5 h-3.5" /> Lihat Bukti
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => api(`/api/admin/txs/${t.id}`, { method: "PATCH", body: { action: "approve" } }),
                        "Donasi disetujui! Dana masuk ke total program dan email feedback telah dikirim."
                      )
                    }
                    className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition"
                  >
                    <Check className="w-3.5 h-3.5" /> Setujui &amp; Konfirmasi
                  </button>
                  <button
                    disabled={busy}
                    onClick={() =>
                      run(
                        () => api(`/api/admin/txs/${t.id}`, { method: "PATCH", body: { action: "reject" } }),
                        "Donasi ditolak - dana tidak dihitung."
                      )
                    }
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition"
                  >
                    Tolak
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* SERTIFIKAT */}
      {tab === "certificates" && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="font-extrabold text-xs text-slate-900">Terbitkan E-Sertifikat</h3>
            <div className="text-xs">
              <label className="font-bold text-slate-700">Penerima</label>
              <select value={certForm.userId} onChange={(e) => setCertForm({ ...certForm, userId: e.target.value })} className={field}>
                <option value="">— Pilih pengguna —</option>
                {initial.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs">
              <label className="font-bold text-slate-700">Judul Kegiatan</label>
              <input
                list="act-list"
                value={certForm.activityTitle}
                onChange={(e) => setCertForm({ ...certForm, activityTitle: e.target.value })}
                placeholder="Pilih atau ketik judul kegiatan"
                className={field}
              />
              <datalist id="act-list">
                {initial.activities.map((a) => (
                  <option key={a.id} value={a.title} />
                ))}
              </datalist>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700">Peran</label>
                <input
                  value={certForm.role}
                  onChange={(e) => setCertForm({ ...certForm, role: e.target.value })}
                  placeholder="Relawan Lapangan"
                  className={field}
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Jam Kerja</label>
                <input
                  type="number"
                  value={certForm.hoursCount}
                  onChange={(e) => setCertForm({ ...certForm, hoursCount: parseInt(e.target.value) || 0 })}
                  className={field}
                />
              </div>
            </div>
            <button
              disabled={busy || !certForm.userId || !certForm.activityTitle}
              onClick={() =>
                run(() => api("/api/admin/certificates", { body: certForm }), "Sertifikat berhasil diterbitkan!")
              }
              className="w-full py-2.5 bg-brand text-white font-bold text-xs rounded-lg disabled:opacity-60"
            >
              Terbitkan E-Sertifikat
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="font-extrabold text-xs text-slate-900">Sertifikat Terbit ({initial.certificates.length})</h3>
            <div className="space-y-2 max-h-[420px] overflow-y-auto">
              {initial.certificates.map((c) => (
                <div key={c.id} className="p-3 bg-slate-50 rounded-lg text-xs space-y-0.5">
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-bold text-slate-800">{c.recipientName}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] text-slate-400">{c.id}</span>
                      <button
                        onClick={() => removeCertificate(c)}
                        title="Cabut sertifikat"
                        className="p-1 rounded text-red-500 hover:bg-red-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">{c.activityTitle}</p>
                  <p className="text-[10px] font-mono text-brand-dark">{c.verificationCode}</p>
                </div>
              ))}
              {initial.certificates.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">Belum ada sertifikat.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TRANSAKSI */}
      {tab === "txs" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Donatur</th>
                  <th className="py-3 px-4">Program</th>
                  <th className="py-3 px-4">Metode</th>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initial.txs.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-800">
                      {t.anon ? "Donatur Anonim" : t.donorName}
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-[200px] truncate">{t.donationId}</td>
                    <td className="py-3 px-4 text-slate-500">{t.method}</td>
                    <td className="py-3 px-4 text-slate-500">{t.createdAt}</td>
                    <td className="py-3 px-4 text-right font-black text-brand-dark">
                      {formatRupiah(t.amount)}
                    </td>
                  </tr>
                ))}
                {initial.txs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Belum ada transaksi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PENGGUNA */}
      {tab === "users" && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Nama</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Volunteer ID</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {initial.users.map((u) => (
                  <tr
                    key={u.id}
                    onClick={() => openUserProfile(u.id)}
                    className="hover:bg-emerald-50/40 cursor-pointer transition"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <span className="hover:text-[#1E7F3B] hover:underline">{u.name}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{u.email}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">{u.volunteerId}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          u.role === "admin" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {u.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openUserProfile(u.id);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-[11px] transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Lihat Profil
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL SCANNER TIKET KEHADIRAN PESERTA (GAYA KAI ACCESS / KONSER) */}
      {showQr && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2.5">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <ScanLine className="w-4 h-4 text-brand" /> Scan Tiket Kehadiran Peserta
              </h3>
              <button onClick={closeQrModal} aria-label="Tutup" className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400 hover:text-slate-700" />
              </button>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">{showQr.title}</p>
              <p className="text-[11px] text-slate-500">
                {showQr.date} · {showQr.location}
              </p>
            </div>

            {/* Scanner Kamera Panitia */}
            <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3">
              <p className="text-[11px] text-slate-300 text-center">
                Arahkan kamera panitia ke <strong>QR E-Tiket</strong> di halaman{" "}
                <span className="font-mono text-[#65C947]">/attendance</span> milik peserta.
              </p>
              <div
                id="admin-ticket-qr-region"
                className="w-full max-w-[240px] mx-auto aspect-square bg-slate-950 rounded-xl overflow-hidden [&_video]:w-full [&_video]:h-full [&_video]:object-cover"
              />
              {!scanCamOn ? (
                <button
                  type="button"
                  onClick={() => void startAdminCam()}
                  disabled={scanningTicket}
                  className="w-full py-2.5 bg-[#1E7F3B] hover:bg-[#142818] text-white font-bold text-xs rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                >
                  <Camera className="w-4 h-4" /> Aktifkan Kamera Scanner
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void stopAdminCam()}
                  className="w-full py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <CameraOff className="w-4 h-4" /> Matikan Kamera
                </button>
              )}
            </div>

            {/* Input Manual Kode Tiket / Volunteer ID */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitTicketScan(scanCodeInput);
              }}
              className="flex gap-2"
            >
              <input
                value={scanCodeInput}
                onChange={(e) => setScanCodeInput(e.target.value)}
                placeholder="Atau ketik Kode Tiket / Volunteer ID..."
                className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
              />
              <button
                type="submit"
                disabled={scanningTicket}
                className="px-4 py-2 bg-[#142818] hover:bg-[#1E7F3B] text-white font-bold text-xs rounded-xl transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                {scanningTicket ? "Proses..." : "Check-in"}
              </button>
            </form>

            {(() => {
              const displayedAttendees =
                liveAttendees ?? initial.attendance.filter((x) => x.activityId === showQr.id);
              return (
                <div className="border-t pt-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-extrabold text-xs text-slate-900 flex items-center gap-2">
                      <span>Kehadiran Peserta ({displayedAttendees.length})</span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
                      </span>
                    </h4>
                    <button
                      type="button"
                      onClick={() => void fetchActivityAttendees(showQr.id)}
                      disabled={loadingAttendees}
                      className="text-[11px] font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3 h-3 ${loadingAttendees ? "animate-spin" : ""}`} />
                      Refresh
                    </button>
                  </div>
                  {displayedAttendees.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-3">
                      Belum ada peserta yang check-in.
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
                      {displayedAttendees.map((x) => (
                        <li key={x.id} className="py-2 flex justify-between items-center gap-3 text-xs">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-800 truncate">{x.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{x.volunteerId}</p>
                          </div>
                          <span className="text-[11px] text-slate-500 shrink-0">
                            {new Date(x.checkInAt).toLocaleString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* MODAL TAMBAH KEGIATAN */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const image = activityPhoto
                  ? await uploadActivityImage(activityPhoto)
                  : newAct.image;
                const body = { ...newAct, image };
                if (editId) {
                  await api(`/api/admin/activities/${editId}`, { method: "PATCH", body });
                } else {
                  await api("/api/admin/activities", { body });
                }
                toast(editId ? "Kegiatan berhasil diperbarui!" : "Kegiatan relawan baru diterbitkan!");
                setShowAdd(false);
                setActivityPhoto(null);
                router.refresh();
              } catch (e: any) {
                toast(e.message || "Gagal menyimpan kegiatan.", "error");
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900">
                {editId ? "Ubah Kegiatan" : "Terbitkan Kegiatan Baru"}
              </h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="font-bold text-slate-700">Judul Kegiatan</label>
              <input
                required
                value={newAct.title}
                onChange={(e) => setNewAct({ ...newAct, title: e.target.value })}
                className={field}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700">Kategori</label>
                <select
                  value={newAct.category}
                  onChange={(e) => setNewAct({ ...newAct, category: e.target.value })}
                  className={field}
                >
                  {ACTIVITY_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700">Mode</label>
                <select
                  value={newAct.type}
                  onChange={(e) => setNewAct({ ...newAct, type: e.target.value })}
                  className={field}
                >
                  <option>On-site</option>
                  <option>Remote</option>
                </select>
              </div>
            </div>
            <div>
              <label className="font-bold text-slate-700">Lokasi</label>
              <input
                required
                value={newAct.location}
                onChange={(e) => setNewAct({ ...newAct, location: e.target.value })}
                className={field}
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Foto Kegiatan (opsional, maks. 50 MB)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0] || null;
                  if (file && file.size > 50 * 1024 * 1024) {
                    toast("Ukuran foto maksimal 50 MB.", "error");
                    e.currentTarget.value = "";
                    setActivityPhoto(null);
                    return;
                  }
                  if (file && file.type && !file.type.startsWith("image/")) {
                    toast("Pilih file foto dengan format gambar apa pun.", "error");
                    e.currentTarget.value = "";
                    setActivityPhoto(null);
                    return;
                  }
                  setActivityPhoto(file);
                }}
                className={field}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Format gambar bebas. {activityPhoto ? `Dipilih: ${activityPhoto.name}` : newAct.image ? "Foto saat ini tetap digunakan jika tidak memilih file baru." : "Jika kosong, foto bawaan akan digunakan."}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div>
                <label className="font-bold text-slate-700">Pelaksanaan</label>
                <input
                  type="date"
                  value={newAct.date}
                  onChange={(e) => setNewAct({ ...newAct, date: e.target.value })}
                  className={field}
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Batas Daftar</label>
                <input
                  type="date"
                  value={newAct.deadline}
                  onChange={(e) => setNewAct({ ...newAct, deadline: e.target.value })}
                  className={field}
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Kuota</label>
                <input
                  type="number"
                  value={newAct.quota}
                  onChange={(e) => setNewAct({ ...newAct, quota: parseInt(e.target.value) || 1 })}
                  className={field}
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Biaya (Rp)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={newAct.fee}
                  onChange={(e) => setNewAct({ ...newAct, fee: Math.max(0, parseInt(e.target.value) || 0) })}
                  placeholder="0 = Gratis"
                  className={field}
                />
              </div>
            </div>
            <div>
              <label className="font-bold text-slate-700">Deskripsi</label>
              <textarea
                rows={3}
                value={newAct.description}
                onChange={(e) => setNewAct({ ...newAct, description: e.target.value })}
                className={field}
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">
                Link Google Drive Dokumentasi 
              </label>
              <input
                type="url"
                value={newAct.driveUrl}
                onChange={(e) => setNewAct({ ...newAct, driveUrl: e.target.value })}
                placeholder="https://drive.google.com/drive/folders/..."
                className={field}
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Hanya tampil di halaman profil untuk peserta yang terdaftar &amp; diterima di kegiatan ini.
              </p>
            </div>
            <button
              disabled={busy}
              className="w-full py-2.5 bg-amber-500 text-slate-950 font-bold rounded-lg disabled:opacity-60"
            >
              {busy
                ? activityPhoto
                  ? "Mengunggah foto & menyimpan..."
                  : editId
                  ? "Menyimpan..."
                  : "Menerbitkan..."
                : editId
                ? "Simpan Perubahan"
                : "Terbitkan Kegiatan"}
            </button>
          </form>
        </div>
      )}
      {/* MODAL TAMBAH / UBAH PROGRAM DONASI */}
      {showDon && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const image = donationPhoto
                  ? await uploadImageFile(donationPhoto, "donations")
                  : newDon.image;
                const body = { ...newDon, image };
                if (editDonId) {
                  await api(`/api/admin/donations/${editDonId}`, { method: "PATCH", body });
                } else {
                  await api("/api/admin/donations", { body });
                }
                toast(editDonId ? "Program donasi diperbarui." : "Program donasi baru diterbitkan!");
                setShowDon(false);
                setDonationPhoto(null);
                router.refresh();
              } catch (err: any) {
                toast(err.message || "Gagal menyimpan program donasi.", "error");
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900">
                {editDonId ? "Ubah Program Donasi" : "Tambah Program Donasi"}
              </h3>
              <button type="button" onClick={() => setShowDon(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div>
              <label className="font-bold text-slate-700">Judul Program</label>
              <input
                required
                value={newDon.title}
                onChange={(e) => setNewDon({ ...newDon, title: e.target.value })}
                className={field}
                placeholder="Bantuan ... untuk ..."
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700">Kategori</label>
                <select
                  value={newDon.category}
                  onChange={(e) => setNewDon({ ...newDon, category: e.target.value })}
                  className={field}
                >
                  {DONATION_CATEGORIES.filter((c) => c !== "Mendesak").map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700">Penggalang</label>
                <input
                  value={newDon.organizer}
                  onChange={(e) => setNewDon({ ...newDon, organizer: e.target.value })}
                  className={field}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700">Target Dana (Rp)</label>
                <input
                  type="number"
                  min={100000}
                  value={newDon.target}
                  onChange={(e) => setNewDon({ ...newDon, target: parseInt(e.target.value) || 0 })}
                  className={field}
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Batas Akhir</label>
                <input
                  type="date"
                  value={newDon.endDate}
                  onChange={(e) => setNewDon({ ...newDon, endDate: e.target.value })}
                  className={field}
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700">Deskripsi</label>
              <textarea
                rows={3}
                value={newDon.description}
                onChange={(e) => setNewDon({ ...newDon, description: e.target.value })}
                className={field}
                placeholder="Jelaskan manfaat program dan penerima manfaatnya..."
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Foto Program Donasi (opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  if (file && !file.type.startsWith("image/")) {
                    toast("File yang dipilih harus berupa gambar.", "error");
                    e.target.value = "";
                    return;
                  }
                  setDonationPhoto(file);
                }}
                className={field}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                {donationPhoto
                  ? `Dipilih: ${donationPhoto.name}`
                  : newDon.image
                  ? "Foto saat ini tetap digunakan jika tidak memilih file baru."
                  : "Unggah file gambar (JPG/PNG/WebP). Jika kosong, foto bawaan digunakan."}
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="flex items-center gap-2 font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={newDon.urgent}
                  onChange={(e) => setNewDon({ ...newDon, urgent: e.target.checked })}
                  className="accent-brand"
                />{" "}
                Tandai mendesak
              </label>
              <label className="flex items-center gap-2 font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={newDon.verified}
                  onChange={(e) => setNewDon({ ...newDon, verified: e.target.checked })}
                  className="accent-brand"
                />{" "}
                Tayangkan (terverifikasi)
              </label>
            </div>

            <button
              disabled={busy}
              className="w-full py-2.5 bg-brand text-white font-bold rounded-lg disabled:opacity-60"
            >
              {busy ? "Menyimpan..." : editDonId ? "Simpan Perubahan" : "Terbitkan Program"}
            </button>
          </form>
        </div>
      )}

      {/* LIGHTBOX MODAL PREVIEW BUKTI TRANSFER DONASI */}
      {previewProof && (
        <div className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden my-auto">
            {/* Header Modal */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-teal-700" />
                  Pratinjau Bukti Donasi: {previewProof.donorName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nominal: <strong className="text-teal-800 font-extrabold">{formatRupiah(previewProof.amount)}</strong> • Metode: <strong className="font-mono text-slate-800">{previewProof.method}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Gambar Bukti Transfer (Scrollable) */}
            <div className="p-4 overflow-y-auto flex-1 bg-slate-900/5 flex flex-col items-center justify-center min-h-[240px]">
              {previewProof.bukti ? (
                <img
                  src={previewProof.bukti}
                  alt="Bukti Transfer Donasi"
                  className="max-h-[50vh] sm:max-h-[55vh] object-contain rounded-xl border border-slate-200 shadow-md bg-white"
                />
              ) : (
                <p className="text-xs text-slate-400">Gambar tidak tersedia</p>
              )}
            </div>

            {/* Rincian Donasi */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-xs space-y-1.5">
              <div className="grid sm:grid-cols-2 gap-2 text-slate-600">
                <p>
                  <strong>Program:</strong> {initial.donations.find((d) => d.id === previewProof.donationId)?.title || "Program donasi"}
                </p>
                <p>
                  <strong>Waktu Kirim:</strong> {previewProof.createdAt}
                </p>
                {previewProof.reference && (
                  <p>
                    <strong>No. Ref:</strong> <span className="font-mono font-bold text-slate-800">{previewProof.reference}</span>
                  </p>
                )}
                {previewProof.donorEmail && (
                  <p>
                    <strong>Email:</strong> {previewProof.donorEmail}
                  </p>
                )}
                {previewProof.donorPhone && (
                  <p>
                    <strong>WhatsApp:</strong> {previewProof.donorPhone}
                  </p>
                )}
              </div>
              {previewProof.note && (
                <p className="text-slate-600 italic pt-1 border-t border-slate-200/60">
                  <strong>Pesan/Doa:</strong> "{previewProof.note}"
                </p>
              )}
            </div>

            {/* Aksi Verifikasi */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-white gap-3">
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Tutup
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    const id = previewProof.id;
                    setPreviewProof(null);
                    run(
                      () => api(`/api/admin/txs/${id}`, { method: "PATCH", body: { action: "reject" } }),
                      "Donasi ditolak - dana tidak dihitung."
                    );
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    const id = previewProof.id;
                    setPreviewProof(null);
                    run(
                      () => api(`/api/admin/txs/${id}`, { method: "PATCH", body: { action: "approve" } }),
                      "Donasi disetujui! Dana masuk ke program dan email terima kasih telah dikirim."
                    );
                  }}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white font-extrabold rounded-xl text-xs flex items-center gap-1.5 shadow-2xs transition"
                >
                  <Check className="w-4 h-4" /> Setujui &amp; Konfirmasi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* MODAL PESERTA KEGIATAN */}
      {showParticipantsAct && (() => {
        const participants = initial.applications.filter(
          (a) => a.activityId === showParticipantsAct.id && a.status === "Diterima"
        );
        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white rounded-2xl max-w-xl w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-start gap-3 border-b pb-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#1E7F3B] shrink-0" />
                    Peserta Terdaftar ({participants.length})
                  </h3>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{showParticipantsAct.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowParticipantsAct(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {participants.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  Belum ada peserta yang diterima untuk kegiatan ini.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 max-h-[60vh] overflow-y-auto">
                  {participants.map((p) => (
                    <li
                      key={p.id}
                      onClick={() => openUserProfile(p.userId)}
                      className="py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-emerald-50/50 rounded-lg cursor-pointer transition"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {p.email} {p.phone ? `· ${p.phone}` : ""}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg text-[10px] shrink-0">
                        <Eye className="w-3 h-3" /> Profil
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        );
      })()}

      {/* MODAL PROFIL USER (RIWAYAT KEGIATAN & DONASI) */}
      {selectedUserId && (() => {
        const u = initial.users.find((x) => x.id === selectedUserId);
        if (!u) return null;
        const userApps = initial.applications.filter((a) => a.userId === u.id);
        const userAttendance = initial.attendance.filter((a) => a.userId === u.id);
        const userCerts = initial.certificates.filter((c) => c.userId === u.id);
        const userTxs = initial.txs.filter((t) => t.userId === u.id);
        const donationMap = new Map(initial.donations.map((d) => [d.id, d.title]));
        const confirmedTotal = userTxs
          .filter((t) => !t.status || t.status === "Dikonfirmasi")
          .reduce((sum, t) => sum + Number(t.amount || 0), 0);

        return (
          <div className="fixed inset-0 z-[60] bg-slate-950/70 flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
              {/* Header */}
              <div className="bg-gradient-to-r from-[#142818] via-[#1B3420] to-[#1E7F3B] p-5 text-white flex items-start justify-between gap-4 rounded-t-2xl">
                <div className="flex items-center gap-3.5 min-w-0">
                  {u.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border-2 border-white/30 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-lg font-black shrink-0">
                      {String(u.name || "U").slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black text-base sm:text-lg truncate">{u.name}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 uppercase">
                        {u.role}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-white/80 mt-0.5">{u.volunteerId}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedUserId(null)}
                  className="p-1 text-white/80 hover:text-white cursor-pointer shrink-0"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-5">
                {/* Info Kontak & Profil */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                  <div className="flex items-center gap-2 text-slate-700 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
                    <span className="truncate">{u.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Phone className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
                    <span>{u.phone || "-"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
                    <span>
                      {u.city || "Kota belum diisi"}
                      {u.gender ? ` · ${u.gender}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
                    <span>Bergabung: {u.createdAt ? formatDateId(u.createdAt) : "-"}</span>
                  </div>
                  {u.bio && (
                    <p className="sm:col-span-2 text-[11px] text-slate-600 pt-1 border-t border-slate-200/70">
                      {u.bio}
                    </p>
                  )}
                </div>

                {/* 3 Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-3">
                    <p className="text-[10px] font-bold uppercase text-emerald-700">Kegiatan Diikuti</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5">{userApps.length}</p>
                    <p className="text-[10px] text-slate-500">
                      {userAttendance.length} absensi · {userCerts.length} sertifikat
                    </p>
                  </div>
                  <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-3">
                    <p className="text-[10px] font-bold uppercase text-blue-700">Total Donasi</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5 truncate">
                      {formatRupiah(confirmedTotal)}
                    </p>
                    <p className="text-[10px] text-slate-500">{userTxs.length} kali transaksi</p>
                  </div>
                  <div className="bg-amber-50/70 border border-amber-200/70 rounded-xl p-3">
                    <p className="text-[10px] font-bold uppercase text-amber-700">E-Sertifikat</p>
                    <p className="text-lg font-black text-slate-900 mt-0.5">{userCerts.length}</p>
                    <p className="text-[10px] text-slate-500">Sertifikat terbit</p>
                  </div>
                </div>

                {/* Sub-tabs */}
                <div className="flex gap-2 border-b border-slate-200 pb-2.5">
                  <button
                    type="button"
                    onClick={() => setUserProfileTab("activities")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                      userProfileTab === "activities"
                        ? "bg-[#142818] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <CalendarDays className="w-3.5 h-3.5" /> Kegiatan Relawan ({userApps.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserProfileTab("donations")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                      userProfileTab === "donations"
                        ? "bg-[#142818] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <HeartHandshake className="w-3.5 h-3.5" /> Riwayat Donasi ({userTxs.length})
                  </button>
                </div>

                {/* Tab Content: Kegiatan Relawan */}
                {userProfileTab === "activities" && (
                  <div className="space-y-2.5">
                    {userApps.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        User ini belum pernah mendaftar kegiatan relawan.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {userApps.map((app) => {
                          const att = userAttendance.find((a) => a.activityId === app.activityId);
                          const hasCert = userCerts.some((c) => c.activityTitle === app.activityTitle);
                          return (
                            <li
                              key={app.id}
                              className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="min-w-0 space-y-1">
                                <p className="font-bold text-xs text-slate-900 truncate">
                                  {app.activityTitle}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  Daftar: {app.appliedDate}
                                  {att && (
                                    <span className="text-[#1E7F3B] font-semibold">
                                      {" "}· Hadir ({new Date(att.checkInAt).toLocaleDateString("id-ID")})
                                    </span>
                                  )}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${statusChip(app.status)}`}>
                                  {app.status}
                                </span>
                                {att && (
                                  <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-50 text-[#1E7F3B] border border-emerald-200">
                                    Hadir QR
                                  </span>
                                )}
                                {hasCert && (
                                  <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-amber-50 text-amber-700 border border-amber-200">
                                    Bersertifikat
                                  </span>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}

                {/* Tab Content: Riwayat Donasi */}
                {userProfileTab === "donations" && (
                  <div className="space-y-2.5">
                    {userTxs.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        User ini belum memiliki riwayat transaksi donasi.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {userTxs.map((tx) => {
                          const txStatus = tx.status || "Dikonfirmasi";
                          return (
                            <li
                              key={tx.id}
                              className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="min-w-0 space-y-1">
                                <p className="font-bold text-xs text-slate-900 truncate">
                                  {donationMap.get(tx.donationId) || `Program Donasi (${tx.donationId})`}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {tx.method} · {formatDateId(tx.createdAt)}
                                  {tx.anon && " · Anonim"}
                                </p>
                              </div>
                              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                                <span className="font-black text-xs text-[#1E7F3B]">
                                  {formatRupiah(tx.amount)}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                    txStatus === "Dikonfirmasi"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : txStatus === "Ditolak"
                                      ? "bg-red-100 text-red-800"
                                      : "bg-amber-100 text-amber-800"
                                  }`}
                                >
                                  {txStatus}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL PREVIEW BUKTI PEMBAYARAN KEGIATAN */}
      {previewAppProof && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-2">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Bukti Pembayaran QRIS</h3>
                <p className="text-[11px] text-slate-500">
                  {previewAppProof.name} · {formatRupiah(previewAppProof.fee || 0)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAppProof(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewAppProof.paymentProof}
                alt={`Bukti bayar ${previewAppProof.name}`}
                className="max-h-[60vh] mx-auto rounded-lg object-contain"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const id = previewAppProof.id;
                  setPreviewAppProof(null);
                  run(
                    () => api(`/api/admin/applications/${id}`, { method: "PATCH", body: { status: "Ditolak" } }),
                    "Pendaftar ditolak."
                  );
                }}
                className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Tolak
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  const id = previewAppProof.id;
                  setPreviewAppProof(null);
                  run(
                    () => api(`/api/admin/applications/${id}`, { method: "PATCH", body: { status: "Diterima" } }),
                    "Pembayaran dikonfirmasi & pendaftar disetujui."
                  );
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Konfirmasi &amp; Setujui
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH / UBAH BERITA */}
      {showBlog && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const image = blogPhoto
                  ? await uploadImageFile(blogPhoto, "blog")
                  : blogForm.image;
                const body = { ...blogForm, image };
                if (editBlogId) {
                  await api(`/api/admin/blog/${editBlogId}`, { method: "PATCH", body });
                } else {
                  await api("/api/admin/blog", { body });
                }
                toast(editBlogId ? "Berita berhasil diperbarui!" : "Berita baru diterbitkan!");
                setShowBlog(false);
                setBlogPhoto(null);
                router.refresh();
              } catch (err: any) {
                toast(err.message || "Gagal menyimpan berita.", "error");
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900">
                {editBlogId ? "Ubah Berita" : "Tulis Berita Baru"}
              </h3>
              <button type="button" onClick={() => setShowBlog(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="font-bold text-slate-700">Judul Berita</label>
              <input
                required
                value={blogForm.title}
                onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                className={field}
                placeholder="Laporan penyaluran / kabar kegiatan..."
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-700">Kategori</label>
                <input
                  value={blogForm.category}
                  onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                  className={field}
                  placeholder="Kabar Kegiatan / Laporan Donasi"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700">Penulis</label>
                <input
                  value={blogForm.author}
                  onChange={(e) => setBlogForm({ ...blogForm, author: e.target.value })}
                  className={field}
                />
              </div>
            </div>
            <div>
              <label className="font-bold text-slate-700">Ringkasan (Excerpt)</label>
              <input
                value={blogForm.excerpt}
                onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                className={field}
                placeholder="Ringkasan singkat artikel..."
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Isi Berita</label>
              <textarea
                required
                rows={5}
                value={blogForm.content}
                onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                className={field}
                placeholder="Tulis isi lengkap berita (pisahkan paragraf dengan baris kosong)..."
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Foto Sampul Berita (opsional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setBlogPhoto(e.target.files?.[0] || null)}
                className={field}
              />
              <p className="mt-1 text-[10px] text-slate-500">
                {blogPhoto
                  ? `Dipilih: ${blogPhoto.name}`
                  : blogForm.image
                  ? "Foto saat ini tetap digunakan jika tidak memilih file baru."
                  : "Unggah gambar JPG/PNG/WebP."}
              </p>
            </div>
            <button
              disabled={busy}
              className="w-full py-2.5 bg-[#1E7F3B] hover:bg-[#142818] text-white font-bold rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {busy ? "Menyimpan..." : editBlogId ? "Simpan Perubahan" : "Terbitkan Berita"}
            </button>
          </form>
        </div>
      )}

      {/* MODAL TAMBAH / UBAH GALERI & HERO */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                const image = galleryPhoto
                  ? await uploadImageFile(galleryPhoto, "gallery")
                  : galleryForm.image;
                if (!image) {
                  toast("Silakan pilih file foto terlebih dahulu.", "error");
                  setBusy(false);
                  return;
                }
                const body = { ...galleryForm, image, ...(editGalleryId ? { id: editGalleryId } : {}) };
                await api("/api/admin/gallery", {
                  method: editGalleryId ? "PATCH" : "POST",
                  body,
                });
                toast(editGalleryId ? "Foto galeri diperbarui!" : "Foto ditambahkan ke galeri!");
                setShowGalleryModal(false);
                setGalleryPhoto(null);
                router.refresh();
              } catch (err: any) {
                toast(err.message || "Gagal menyimpan foto galeri.", "error");
              } finally {
                setBusy(false);
              }
            }}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900">
                {editGalleryId ? "Ubah Foto Galeri" : "Tambah Foto Galeri"}
              </h3>
              <button type="button" onClick={() => setShowGalleryModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="font-bold text-slate-700">Judul Dokumentasi</label>
              <input
                required
                value={galleryForm.title}
                onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                className={field}
                placeholder="Penanaman Mangrove Gresik..."
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Kategori</label>
              <input
                value={galleryForm.category}
                onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                className={field}
                placeholder="Lingkungan / Sosial / Pendidikan"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">Keterangan Singkat</label>
              <textarea
                rows={2}
                value={galleryForm.caption}
                onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
                className={field}
                placeholder="Ceritakan momen singkat foto ini..."
              />
            </div>
            <div>
              <label className="font-bold text-slate-700">File Foto</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setGalleryPhoto(e.target.files?.[0] || null)}
                className={field}
              />
              <p className="mt-1 text-[10px] text-slate-500">
                {galleryPhoto
                  ? `Dipilih: ${galleryPhoto.name}`
                  : galleryForm.image
                  ? "Foto saat ini tetap digunakan jika tidak memilih file baru."
                  : "Wajib unggah file gambar (JPG/PNG/WebP)."}
              </p>
            </div>
            <label className="flex items-center gap-2 font-bold text-slate-700 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={galleryForm.showInHero}
                onChange={(e) => setGalleryForm({ ...galleryForm, showInHero: e.target.checked })}
                className="accent-brand"
              />
              Tampilkan juga di Hero Slider Halaman Utama
            </label>
            <button
              disabled={busy}
              className="w-full py-2.5 bg-[#1E7F3B] hover:bg-[#142818] text-white font-bold rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {busy ? "Menyimpan..." : editGalleryId ? "Simpan Perubahan" : "Simpan ke Galeri"}
            </button>
          </form>
        </div>
      )}

      </div>{/* /admin-management-tabs */}
    </div>
  );
}
