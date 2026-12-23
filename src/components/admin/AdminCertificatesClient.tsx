"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Search,
  Trash2,
  Upload,
  CheckCircle2,
  Users,
  Save,
} from "lucide-react";
import { uploadImageFile } from "@/lib/activity-upload";
import { api, toast } from "@/lib/client";
import { toTitleCase } from "@/lib/format";
import type { Certificate } from "@/lib/types";

interface ParticipantOption {
  userId: string;
  name: string;
  email: string;
}

interface ActivityOption {
  id: string;
  title: string;
  date: string;
  acceptedCount: number;
  participants: ParticipantOption[];
  certificateTemplate?: string;
}

interface Props {
  activities: ActivityOption[];
  certificates: Certificate[];
}

export default function AdminCertificatesClient({
  activities,
  certificates,
}: Props) {
  const router = useRouter();
  const [selectedActivityId, setSelectedActivityId] = useState(
    activities[0]?.id || ""
  );
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [participantSearch, setParticipantSearch] = useState("");
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templatePreview, setTemplatePreview] = useState(
    activities[0]?.certificateTemplate || ""
  );
  const [filterActId, setFilterActId] = useState("ALL");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const selectedActivity = useMemo(
    () => activities.find((a) => a.id === selectedActivityId) || null,
    [activities, selectedActivityId]
  );

  const issuedUserIdsForSelected = useMemo(() => {
    const s = new Set<string>();
    if (!selectedActivity) return s;
    for (const c of certificates) {
      if (
        c.activityId === selectedActivity.id ||
        c.activityTitle === selectedActivity.title
      ) {
        s.add(c.userId);
      }
    }
    return s;
  }, [certificates, selectedActivity]);

  const filteredParticipants = useMemo(() => {
    if (!selectedActivity) return [];
    const q = participantSearch.trim().toLowerCase();
    if (!q) return selectedActivity.participants;
    return selectedActivity.participants.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
    );
  }, [selectedActivity, participantSearch]);

  const handleSelectActivity = (id: string) => {
    setSelectedActivityId(id);
    setSelectedUserIds([]);
    setParticipantSearch("");
    setTemplateFile(null);
    const act = activities.find((a) => a.id === id);
    setTemplatePreview(act?.certificateTemplate || "");
  };

  const toggleUser = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((x) => x !== userId)
        : [...prev, userId]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (!f) return;
    if (!f.type.startsWith("image/") && !f.name.toLowerCase().endsWith(".svg")) {
      toast("File desain harus berupa gambar (PNG, JPG, WebP, atau SVG).", "error");
      e.target.value = "";
      return;
    }
    setTemplateFile(f);
    setTemplatePreview(URL.createObjectURL(f));
  };

  const uploadIfNeeded = async (): Promise<string> => {
    if (templateFile) {
      return await uploadImageFile(templateFile, "certificates");
    }
    return selectedActivity?.certificateTemplate || templatePreview || "";
  };

  const handleSaveTemplateOnly = async () => {
    if (!selectedActivityId) return toast("Pilih kegiatan dulu.", "error");
    if (!templateFile && !templatePreview) {
      return toast("Silakan unggah desain sertifikat terlebih dahulu.", "error");
    }
    setBusy(true);
    try {
      const templateUrl = await uploadIfNeeded();
      await api("/api/admin/certificates", {
        method: "PATCH",
        body: { activityId: selectedActivityId, templateUrl },
      });
      toast("Desain template sertifikat berhasil disimpan.");
      setTemplateFile(null);
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Gagal menyimpan template.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleIssue = async () => {
    if (!selectedActivityId) return toast("Pilih kegiatan dulu.", "error");
    if (selectedUserIds.length === 0) {
      return toast("Centang minimal satu peserta atau klik Pilih semua.", "error");
    }
    setBusy(true);
    try {
      const templateUrl = await uploadIfNeeded();
      const res = await api<{
        issuedCount: number;
        skippedCount: number;
        totalParticipants: number;
      }>("/api/admin/certificates", {
        body: {
          activityId: selectedActivityId,
          templateUrl,
          targetUserIds: selectedUserIds,
        },
      });
      if (res.issuedCount === 0) {
        toast(
          `${res.totalParticipants} peserta yang dipilih sudah memiliki sertifikat (template diperbarui).`
        );
      } else {
        toast(
          `Berhasil menerbitkan ${res.issuedCount} sertifikat PDF${
            res.skippedCount > 0 ? ` (${res.skippedCount} sudah terbit sebelumnya)` : ""
          }!`
        );
      }
      setTemplateFile(null);
      setSelectedUserIds([]);
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Gagal menerbitkan sertifikat.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async (c: Certificate) => {
    if (!confirm(`Cabut sertifikat milik ${c.recipientName}?`)) return;
    setBusy(true);
    try {
      await api(`/api/admin/certificates/${c.id}`, { method: "DELETE" });
      toast("Sertifikat berhasil dicabut.");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Gagal mencabut sertifikat.", "error");
    } finally {
      setBusy(false);
    }
  };

  const filteredCerts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      if (filterActId !== "ALL") {
        const target = activities.find((a) => a.id === filterActId);
        const matchAct =
          c.activityId === filterActId ||
          (target && c.activityTitle === target.title);
        if (!matchAct) return false;
      }
      if (
        q &&
        !c.recipientName.toLowerCase().includes(q) &&
        !c.id.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [certificates, filterActId, search, activities]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#142818] tracking-tight">
          E-Sertifikat
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Pilih kegiatan, unggah desain template (PNG, JPG, WebP, atau SVG), lalu terbitkan untuk semua peserta atau peserta tertentu. Hasil unduhan user selalu berupa PDF.
        </p>
      </div>

      {/* Form Upload Template & Terbitkan */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 block">
              Pilih Kegiatan
            </label>
            <select
              value={selectedActivityId}
              onChange={(e) => handleSelectActivity(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl bg-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
            >
              <option value="">— Pilih kegiatan —</option>
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.acceptedCount} peserta)
                </option>
              ))}
            </select>
            {selectedActivity && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-[#1E7F3B]" />
                  <strong className="text-slate-800">
                    {selectedActivity.acceptedCount}
                  </strong>{" "}
                  peserta diterima
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <strong className="text-slate-800">
                    {issuedUserIdsForSelected.size}
                  </strong>{" "}
                  sertifikat terbit
                </span>
              </div>
            )}
          </div>

          {/* Daftar Penerima Sertifikat (langsung checklist + Pilih semua) */}
          <div className="space-y-2">
            <label className="font-bold text-slate-700 block">
              Penerima Sertifikat
            </label>

            {selectedActivity && (
              <div className="border border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={participantSearch}
                      onChange={(e) => setParticipantSearch(e.target.value)}
                      placeholder="Cari peserta..."
                      className="w-full pl-7 pr-2.5 py-1.5 border border-slate-200 rounded-lg text-[11px] bg-white focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedUserIds(
                        selectedUserIds.length === selectedActivity.participants.length
                          ? []
                          : selectedActivity.participants.map((p) => p.userId)
                      )
                    }
                    className="text-[10px] font-bold text-[#1E7F3B] hover:underline shrink-0 cursor-pointer"
                  >
                    {selectedUserIds.length === selectedActivity.participants.length
                      ? "Batal semua"
                      : "Pilih semua"}
                  </button>
                </div>

                <div className="max-h-48 overflow-y-auto divide-y divide-slate-200/60 pr-1">
                  {filteredParticipants.length === 0 ? (
                    <p className="text-[11px] text-slate-400 text-center py-3">
                      Tidak ada peserta ditemukan.
                    </p>
                  ) : (
                    filteredParticipants.map((p) => {
                      const checked = selectedUserIds.includes(p.userId);
                      const already = issuedUserIdsForSelected.has(p.userId);
                      return (
                        <label
                          key={p.userId}
                          className="flex items-center justify-between gap-2 py-2 cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleUser(p.userId)}
                              className="accent-[#1E7F3B] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 truncate text-[11px]">
                                {toTitleCase(p.name)}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {p.email}
                              </p>
                            </div>
                          </div>
                          {already && (
                            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                              Terbit
                            </span>
                          )}
                        </label>
                      );
                    })
                  )}
                </div>

                <p className="text-[10px] text-slate-500 pt-1">
                  Dipilih: <strong className="text-slate-800">{selectedUserIds.length}</strong> dari{" "}
                  {selectedActivity.participants.length} peserta
                </p>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 block">
              Upload Desain Template Sertifikat
            </label>
            <label className="flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-slate-300 hover:border-[#1E7F3B] rounded-xl bg-slate-50/60 cursor-pointer transition text-center">
              <Upload className="w-5 h-5 text-[#1E7F3B]" />
              <span className="font-bold text-slate-700">
                {templateFile
                  ? templateFile.name
                  : "Pilih file desain (PNG, JPG, WebP, SVG)"}
              </span>
              <span className="text-[10px] text-slate-400">
                Rasio A4 Landscape (297 × 210 mm), kosongkan area nama peserta.
              </span>
              <input
                type="file"
                accept="image/*,.svg"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              disabled={busy || !selectedActivityId}
              onClick={() => void handleIssue()}
              className="flex-1 py-2.5 px-4 bg-[#142818] hover:bg-[#1E7F3B] text-white font-bold rounded-xl inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <Award className="w-4 h-4" />
              {busy
                ? "Memproses..."
                : `Terbitkan (${selectedUserIds.length})`}
            </button>
            <button
              type="button"
              disabled={busy || !selectedActivityId || (!templateFile && !templatePreview)}
              onClick={() => void handleSaveTemplateOnly()}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> Simpan Desain
            </button>
          </div>
        </div>

        {/* Live Preview Area */}
        <div className="lg:col-span-7 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Pratinjau Desain &amp; Posisi Nama (Hasil Unduhan: PDF)
          </p>
          {templatePreview ? (
            <div className="relative w-full aspect-[297/210] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={templatePreview}
                alt="Pratinjau template sertifikat"
                className="w-full h-full object-cover"
              />
              {/* Sample Recipient Name Overlay */}
              <div className="pointer-events-none absolute inset-x-[10%] top-[43.5%] -translate-y-1/2 text-center">
                <span className="font-serif italic text-[#1B4332] text-base sm:text-2xl md:text-3xl font-bold drop-shadow-[0_1px_1px_rgba(255,255,255,0.85)]">
                  Nama Peserta
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full aspect-[297/210] rounded-2xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center p-6 space-y-2">
              <Award className="w-9 h-9 text-slate-300" />
              <p className="text-xs font-bold text-slate-500">
                Belum ada desain template untuk kegiatan ini
              </p>
              <p className="text-[11px] text-slate-400 max-w-xs">
                Unggah file desain seperti <span className="font-mono">sertif ksong.svg</span>, PNG, JPG, atau WebP. Hasil akhir yang diunduh peserta selalu PDF.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Daftar Sertifikat Terbit */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-extrabold text-sm text-slate-900">
            Sertifikat Terbit ({filteredCerts.length})
          </h2>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <select
              value={filterActId}
              onChange={(e) => setFilterActId(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
            >
              <option value="ALL">Semua Kegiatan</option>
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama / ID..."
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Penerima</th>
                <th className="py-3 px-4">Kegiatan</th>
                <th className="py-3 px-4">Tanggal Terbit</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCerts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Belum ada sertifikat terbit.
                  </td>
                </tr>
              ) : (
                filteredCerts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {toTitleCase(c.recipientName)}
                      <span className="block text-[10px] font-mono text-slate-400 font-normal">
                        {c.id}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-[300px] truncate">
                      {c.activityTitle}
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {c.dateIssued}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRevoke(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Cabut
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
