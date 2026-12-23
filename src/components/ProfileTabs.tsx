"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, ExternalLink, FolderOpen, QrCode, Settings, ShieldCheck, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { api, toast } from "@/lib/client";

interface Props {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    bio: string;
    role: string;
    avatar?: string;
    volunteerId?: string;
  };
  stats: { label: string; value: string }[];
  txs: {
    id: string;
    amount: number;
    method: string;
    note: string;
    anon: boolean;
    date: string;
    campaign: string;
    status?: string;
  }[];
  apps: { id: string; activityId?: string; title: string; status: string; date: string; driveUrl?: string }[];
  certs: { id: string; title: string; code: string; date: string }[];
}

const TABS = ["Donasi Saya", "Relawan Saya"];

export default function ProfileTabs({ user, stats, txs, apps, certs }: Props) {
  const isAdmin = user.role === "admin";
  const [tab, setTab] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profile, setProfile] = useState({
    name: user.name,
    phone: user.phone,
    city: user.city,
    bio: user.bio,
    avatar: user.avatar || "",
  });
  const [pw, setPw] = useState({ oldPassword: "", newPassword: "" });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return toast("File foto profil harus berupa gambar.", "error");
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const SIZE = 320;
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > SIZE) {
            h *= SIZE / w;
            w = SIZE;
          }
        } else {
          if (h > SIZE) {
            w *= SIZE / h;
            h = SIZE;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
          setProfile((p) => ({ ...p, avatar: dataUrl }));
          toast("Foto profil dipilih. Klik Simpan Profil untuk menerapkan.");
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/profile", { method: "PATCH", body: profile });
      toast("Profil berhasil diperbarui.");
      setSettingsOpen(false);
      router.refresh();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const changePw = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/auth/change-password", { body: pw });
      toast("Password diubah. Silakan login kembali.", "warning");
      try {
        await api("/api/auth/logout", { method: "POST" });
      } catch {}
      router.push("/auth/login");
      router.refresh();
    } catch (err: any) {
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const statusColor = (s: string) =>
    s === "Diterima"
      ? "bg-emerald-100 text-emerald-800"
      : s === "Ditolak"
      ? "bg-red-100 text-red-800"
      : "bg-amber-100 text-amber-800";

  return (
    <div className="space-y-6">
      {/* Header Banner dengan Tombol Settings di Sisi Kanan */}
      <div className="bg-gradient-to-r from-[#142818] via-[#1B3420] to-[#1E7F3B] rounded-3xl p-6 text-white flex flex-col sm:flex-row items-center gap-5 shadow-md relative">
        <div className="relative shrink-0">
          {profile.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-white/60 shadow-sm"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/50 flex items-center justify-center text-3xl font-black">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left space-y-1 min-w-0">
          <h1 className="text-xl font-black truncate">{user.name}</h1>
          <p className="text-xs text-white/80 truncate">{user.email}</p>
          {!isAdmin && user.volunteerId && (
            <p className="text-[11px] font-mono bg-white/20 inline-block px-2.5 py-0.5 rounded-full">
              {user.volunteerId}
            </p>
          )}
        </div>

        {/* Settings Icon Button replacing Role & Terdaftar */}
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Pengaturan Profil"
          title="Pengaturan Profil"
          className="w-11 h-11 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white transition cursor-pointer shrink-0"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {/* Stats Cards (Hanya untuk User Biasa) */}
      {!isAdmin && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="bg-white border border-slate-200/80 rounded-2xl p-4 text-center shadow-2xs">
              <p className="text-lg font-black text-[#1E7F3B]">{s.value}</p>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Main Content Tabs (User: Donasi Saya & Relawan Saya, Admin: Panel Admin Shortcut) */}
      {isAdmin ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 text-center space-y-3 shadow-2xs">
          <ShieldCheck className="w-8 h-8 text-[#1E7F3B] mx-auto" />
          <h2 className="font-black text-slate-900 text-base">Akun Administrator NARASSA</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Gunakan ikon pengaturan di kanan atas untuk mengubah foto profil, data akun, atau password Anda.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white font-bold text-xs rounded-full shadow-sm hover:opacity-95 transition"
          >
            Buka Panel Admin
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-2xs">
          <div className="flex border-b border-slate-200 overflow-x-auto">
            {TABS.map((t, i) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(i)}
                className={`px-5 py-3.5 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  tab === i
                    ? "text-[#1E7F3B] border-b-2 border-[#1E7F3B] bg-[#EDF7EF]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-5">
            {tab === 0 && (
              <div className="space-y-3">
                {txs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    Belum ada donasi.{" "}
                    <Link href="/donation" className="text-[#1E7F3B] font-bold hover:underline">
                      Mulai berdonasi
                    </Link>
                  </p>
                ) : (
                  txs.map((t) => (
                    <div key={t.id} className="flex justify-between items-center p-3.5 bg-[#F6F8F5] rounded-2xl text-xs">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-800">{t.campaign}</p>
                        <p className="text-[11px] text-slate-400">
                          {t.date} · {t.method} {t.anon && "· Anonim"}
                        </p>
                        {t.note && <p className="text-[11px] italic text-slate-500">"{t.note}"</p>}
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span
                          className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            (t.status || "Dikonfirmasi") === "Dikonfirmasi"
                              ? "bg-emerald-100 text-emerald-700"
                              : (t.status || "") === "Ditolak"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {t.status || "Dikonfirmasi"}
                        </span>
                        <span className="font-black text-[#1E7F3B]">{formatRupiah(t.amount)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 1 && (
              <div className="space-y-3">
                {apps.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    Belum terdaftar di kegiatan.{" "}
                    <Link href="/activity" className="text-[#1E7F3B] font-bold hover:underline">
                      Lihat kegiatan
                    </Link>
                  </p>
                ) : (
                  apps.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 bg-[#F6F8F5] rounded-2xl text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <p className="font-bold text-slate-800">{a.title}</p>
                        <p className="text-[11px] text-slate-400">Daftar: {a.date}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${statusColor(a.status)}`}>
                          {a.status}
                        </span>
                        {a.status === "Diterima" && (
                          <Link
                            href="/attendance"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-[#1E7F3B] text-[#142818] font-bold text-[11px] transition"
                          >
                            <QrCode className="w-3 h-3 text-[#1E7F3B]" /> Tiket QR
                          </Link>
                        )}
                        {a.status === "Diterima" && a.driveUrl && (
                          <a
                            href={a.driveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E7F3B] hover:bg-[#142818] text-white font-bold text-[11px] transition"
                          >
                            <FolderOpen className="w-3 h-3" /> Dokumentasi
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
                {certs.length > 0 && (
                  <div className="border-t pt-3 mt-3">
                    <p className="text-[10px] font-bold uppercase text-slate-400 mb-2">Sertifikat Terkait</p>
                    {certs.map((c) => (
                      <div key={c.id} className="flex justify-between items-center p-3 bg-[#EDF7EF] rounded-xl text-xs mb-2">
                        <div>
                          <p className="font-bold text-slate-800">{c.title}</p>
                          <p className="text-[10px] font-mono text-slate-400">{c.id}</p>
                        </div>
                        <Link href="/certificates" className="text-[#1E7F3B] font-bold text-[11px] hover:underline">
                          Lihat →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Pengaturan Profil & Foto Profil */}
      {settingsOpen && (
        <div className="fixed inset-0 z-[130] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 space-y-5 border border-slate-200 shadow-2xl my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#1E7F3B]" />
                <h2 className="font-black text-slate-900 text-base">Pengaturan Profil &amp; Keamanan</h2>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <form onSubmit={saveProfile} className="space-y-3 text-xs">
                <h3 className="font-extrabold text-slate-900 text-sm">Ubah Profil</h3>

                {/* Upload Foto Profil */}
                <div className="flex items-center gap-3 p-3 bg-[#F6F8F5] rounded-2xl border border-slate-200/70">
                  {profile.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatar}
                      alt="Preview"
                      className="w-12 h-12 rounded-full object-cover border border-slate-300 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-[#DCF0E3] text-[#142818] flex items-center justify-center font-black text-base shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="space-y-1">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-[#1E7F3B] rounded-lg font-bold text-[11px] text-slate-700 transition cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#1E7F3B]" /> Ganti Foto Profil
                    </button>
                    {profile.avatar && (
                      <button
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, avatar: "" }))}
                        className="block text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                </div>

                {(
                  [
                    ["name", "Nama Lengkap"],
                    ["phone", "No. HP"],
                    ["city", "Kota"],
                  ] as const
                ).map(([k, label]) => (
                  <div key={k}>
                    <label className="font-bold text-slate-700">{label}</label>
                    <input
                      value={(profile as any)[k]}
                      onChange={(e) => setProfile({ ...profile, [k]: e.target.value })}
                      className="w-full p-2.5 border border-slate-200 rounded-xl mt-1 focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
                    />
                  </div>
                ))}
                <div>
                  <label className="font-bold text-slate-700">Bio</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl mt-1 focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
                  />
                </div>
                <button
                  disabled={busy}
                  className="w-full py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  {busy ? "Menyimpan..." : "Simpan Profil"}
                </button>
              </form>

              <form onSubmit={changePw} className="space-y-3 text-xs">
                <h3 className="font-extrabold text-slate-900 text-sm">Ubah Password</h3>
                <div>
                  <label className="font-bold text-slate-700">Password Lama</label>
                  <input
                    type="password"
                    required
                    value={pw.oldPassword}
                    onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl mt-1 focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Password Baru</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={pw.newPassword}
                    onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl mt-1 focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
                  />
                </div>
                <p className="text-[10px] text-amber-600 font-bold">
                  *Sistem akan melakukan logout otomatis setelah mengganti password.
                </p>
                <button
                  disabled={busy}
                  className="w-full py-2.5 bg-[#142818] hover:bg-[#1B3420] text-white font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  Simpan &amp; Relogin
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
