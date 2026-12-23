"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, X, Calendar, Images } from "lucide-react";
import { uploadImageFile } from "@/lib/activity-upload";
import { api, toast } from "@/lib/client";
import type { GalleryItem } from "@/lib/types";

interface Props {
  initialItems: GalleryItem[];
  activities: { id: string; title: string }[];
}

export default function AdminGalleryClient({ initialItems, activities }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [activityId, setActivityId] = useState(activities[0]?.id || "");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [existingImage, setExistingImage] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);

  const actMap = new Map(activities.map((a) => [a.id, a.title]));

  const openCreate = () => {
    setEditId(null);
    setActivityId(activities[0]?.id || "");
    setDate(new Date().toISOString().split("T")[0]);
    setExistingImage("");
    setFile(null);
    setPreview("");
    setOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setEditId(item.id);
    setActivityId(item.activityId || activities[0]?.id || "");
    setDate(item.date || new Date().toISOString().split("T")[0]);
    setExistingImage(item.image);
    setFile(null);
    setPreview(item.image);
    setOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast("File harus berupa gambar.", "error");
      e.target.value = "";
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityId) return toast("Pilih kegiatan terlebih dahulu.", "error");
    if (!date) return toast("Pilih tanggal dokumentasi.", "error");

    setBusy(true);
    try {
      const image = file ? await uploadImageFile(file, "gallery") : existingImage;
      if (!image) {
        toast("Silakan unggah file foto terlebih dahulu.", "error");
        setBusy(false);
        return;
      }

      await api("/api/admin/gallery", {
        method: editId ? "PATCH" : "POST",
        body: editId ? { id: editId, image, activityId, date } : { image, activityId, date },
      });

      toast(editId ? "Foto galeri diperbarui." : "Foto ditambahkan ke galeri.");
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Gagal menyimpan foto galeri.", "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!confirm("Hapus foto ini dari galeri?")) return;
    setBusy(true);
    try {
      await api(`/api/admin/gallery?id=${encodeURIComponent(item.id)}`, { method: "DELETE" });
      toast("Foto galeri dihapus.");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Gagal menghapus foto.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#142818] tracking-tight">Dokumentasi</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Unggah foto dokumentasi kegiatan untuk ditampilkan di galeri dan slider hero halaman utama.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="self-start sm:self-auto px-4 py-2.5 bg-[#142818] hover:bg-[#1E7F3B] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Tambah Foto
        </button>
      </div>

      {initialItems.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center space-y-2">
          <Images className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-600">Belum ada foto di galeri</p>
          <p className="text-xs text-slate-400">Klik tombol Tambah Foto untuk mulai mengunggah.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {initialItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={actMap.get(item.activityId) || "Foto galeri"}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-2.5 flex-1 flex flex-col">
                <div className="space-y-1 flex-1">
                  <p className="text-xs font-bold text-slate-900 line-clamp-2">
                    {actMap.get(item.activityId) || "Kegiatan NARASSA"}
                  </p>
                  <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#1E7F3B]" /> {item.date || item.createdAt}
                  </p>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    disabled={busy}
                    className="flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Pencil className="w-3 h-3" /> Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    disabled={busy}
                    className="flex-1 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[1px] flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 text-xs shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-bold text-sm text-slate-900">
                {editId ? "Ubah Foto Galeri" : "Tambah Foto Galeri"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Upload Gambar</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full p-2 border border-slate-200 rounded-xl text-xs bg-slate-50"
              />
              {preview && (
                <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[16/10] bg-slate-100 mt-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="Pratinjau" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Kegiatan</label>
              <select
                required
                value={activityId}
                onChange={(e) => setActivityId(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
              >
                <option value="">— Pilih kegiatan —</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Tanggal</label>
              <input
                required
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#1E7F3B]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 bg-[#142818] hover:bg-[#1E7F3B] text-white font-bold rounded-xl transition cursor-pointer disabled:opacity-60"
            >
              {busy ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Simpan Foto"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
