import fs from "fs";
import path from "path";
import { error, json } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { getSupabaseClient, uid } from "@/lib/db";

const BUCKET = "activity-images";
const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const CERT_MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB for certificate templates (incl. SVG)
const ALLOWED_FOLDERS = new Set([
  "activities",
  "donations",
  "avatars",
  "blog",
  "feed",
  "gallery",
  "certificates",
]);

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return error("Silakan login untuk mengunggah gambar.", 401);

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return error("Format upload tidak valid. Gunakan multipart/form-data.");
  }

  const file = formData.get("file");
  const rawFolder = String(formData.get("folder") || "activities").trim();
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "activities";

  if (folder !== "avatars" && user.role !== "admin") {
    return error("Akses admin diperlukan untuk mengunggah gambar ini.", 403);
  }

  const maxFileSize = folder === "certificates" ? CERT_MAX_FILE_SIZE : DEFAULT_MAX_FILE_SIZE;
  if (!(file instanceof File)) {
    return error("File gambar tidak ditemukan.");
  }
  if (file.size <= 0 || file.size > maxFileSize) {
    return error(`Ukuran gambar maksimal ${folder === "certificates" ? "25 MB" : "10 MB"}.`);
  }
  if (!file.type.startsWith("image/")) {
    return error("File harus berupa gambar (JPG, PNG, WebP, dll).");
  }

  const ext =
    file.name.match(/\.([a-zA-Z0-9]{1,10})$/)?.[1]?.toLowerCase() ||
    file.type.split("/")[1]?.replace(/[^a-z0-9]/gi, "") ||
    "png";
  const fileName = `${uid(`${folder.slice(0, 3)}-`)}.${ext}`;
  const storagePath = `${folder}/${fileName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // 1. Jika Supabase Storage tersedia, unggah via service role
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error: uploadErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (!uploadErr) {
      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
      return json({ ok: true, url: pub.publicUrl, path: storagePath, storage: "supabase" });
    }
    console.warn(`[Upload] Supabase Storage gagal (${uploadErr.message}), fallback ke lokal.`);
  }

  // 2. Fallback lokal: simpan ke public/uploads/<folder>/<fileName>
  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, fileName), buffer);
    return json({
      ok: true,
      url: `/uploads/${folder}/${fileName}`,
      path: storagePath,
      storage: "local",
    });
  } catch {
    // 3. Fallback terakhir (misal filesystem read-only): data URL base64
    const dataUrl = `data:${file.type};base64,${buffer.toString("base64")}`;
    return json({ ok: true, url: dataUrl, path: storagePath, storage: "inline" });
  }
}
