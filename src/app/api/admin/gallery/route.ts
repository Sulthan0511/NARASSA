import { revalidatePath } from "next/cache";
import { error, json, readBody } from "@/lib/api";
import { getGalleryItems, mutate, uid } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import type { GalleryItem } from "@/lib/types";

function saveGallery(
  m: { settings: { key: string; value: unknown }[] },
  items: GalleryItem[]
) {
  const existing = m.settings.find((s) => s.key === "gallery_items");
  if (existing) existing.value = items;
  else m.settings.push({ key: "gallery_items", value: items });
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);
  const { getDB } = await import("@/lib/db");
  const db = await getDB({ fresh: true });
  return json({ ok: true, items: getGalleryItems(db) });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const b = await readBody<{
    image?: string;
    activityId?: string;
    date?: string;
  }>(req);

  const image = (b.image || "").trim();
  const activityId = (b.activityId || "").trim();
  const date = (b.date || "").trim() || new Date().toISOString().split("T")[0];

  if (!image) return error("Foto galeri wajib diunggah.");
  if (!activityId) return error("Pilih kegiatan terlebih dahulu.");

  const created = await mutate((m) => {
    const current = [...getGalleryItems(m)];
    const item: GalleryItem = {
      id: uid("gl-"),
      image,
      activityId,
      date,
      createdAt: new Date().toISOString().split("T")[0],
    };
    current.unshift(item);
    saveGallery(m, current);
    return item;
  });

  revalidatePath("/");
  revalidatePath("/admin/gallery");
  return json({ ok: true, item: created });
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const b = await readBody<{
    id?: string;
    image?: string;
    activityId?: string;
    date?: string;
  }>(req);

  if (!b.id) return error("ID galeri wajib diisi.");

  const ok = await mutate((m) => {
    const current = [...getGalleryItems(m)];
    const idx = current.findIndex((x) => x.id === b.id);
    if (idx === -1) return false;
    const item: GalleryItem = { ...current[idx] };
    if (b.image !== undefined && b.image.trim()) item.image = b.image.trim();
    if (b.activityId !== undefined && b.activityId.trim()) item.activityId = b.activityId.trim();
    if (b.date !== undefined && b.date.trim()) item.date = b.date.trim();
    current[idx] = item;
    saveGallery(m, current);
    return true;
  });

  if (!ok) return error("Item galeri tidak ditemukan.", 404);
  revalidatePath("/");
  revalidatePath("/admin/gallery");
  return json({ ok: true });
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) return error("ID galeri wajib diisi.");

  const ok = await mutate((m) => {
    const current = getGalleryItems(m);
    const next = current.filter((x) => x.id !== id);
    if (next.length === current.length) return false;
    saveGallery(m, next);
    return true;
  });

  if (!ok) return error("Item galeri tidak ditemukan.", 404);
  revalidatePath("/");
  revalidatePath("/admin/gallery");
  return json({ ok: true });
}
