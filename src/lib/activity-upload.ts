const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024;
const CERT_MAX_FILE_SIZE = 25 * 1024 * 1024;

export type UploadFolder =
  | "activities"
  | "donations"
  | "avatars"
  | "blog"
  | "feed"
  | "gallery"
  | "certificates";

export async function uploadImageFile(
  file: File,
  folder: UploadFolder = "activities"
): Promise<string> {
  const maxSize = folder === "certificates" ? CERT_MAX_FILE_SIZE : DEFAULT_MAX_FILE_SIZE;
  if (file.size <= 0 || file.size > maxSize) {
    throw new Error(
      `Ukuran foto harus lebih dari 0 dan maksimal ${folder === "certificates" ? "25 MB" : "10 MB"}.`
    );
  }
  if (!file.type.startsWith("image/")) {
    throw new Error("File yang dipilih harus berupa gambar.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.url) {
    throw new Error(data?.error || "Gagal mengunggah file gambar.");
  }
  return data.url as string;
}

export async function uploadActivityImage(file: File): Promise<string> {
  return uploadImageFile(file, "activities");
}
