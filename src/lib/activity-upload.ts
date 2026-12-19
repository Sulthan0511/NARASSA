const MAX_FILE_SIZE = 10 * 1024 * 1024;

export type UploadFolder = "activities" | "donations" | "avatars" | "blog" | "feed";

export async function uploadImageFile(
  file: File,
  folder: UploadFolder = "activities"
): Promise<string> {
  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran foto harus lebih dari 0 dan maksimal 10 MB.");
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
