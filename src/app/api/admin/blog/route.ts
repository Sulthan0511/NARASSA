import { revalidatePath } from "next/cache";
import { error, json, readBody } from "@/lib/api";
import { mutate, uid } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const b = await readBody<{
    title?: string;
    category?: string;
    author?: string;
    excerpt?: string;
    content?: string;
    image?: string;
  }>(req);

  const title = (b.title || "").trim();
  const content = (b.content || "").trim();
  if (!title) return error("Judul berita wajib diisi.");
  if (!content) return error("Isi berita wajib diisi.");

  const created = await mutate((m) => {
    const baseSlug = toSlug(title) || uid("post-");
    const slugExists = m.blog.some((p) => p.slug === baseSlug);
    const slug = slugExists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const post = {
      id: uid("bl-"),
      title,
      slug,
      excerpt: (b.excerpt || "").trim() || content.slice(0, 140) + (content.length > 140 ? "..." : ""),
      content,
      image:
        (b.image || "").trim() ||
        "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80",
      category: (b.category || "").trim() || "Kabar Kegiatan",
      author: (b.author || "").trim() || admin.name || "Tim Editorial NARASSA",
      createdAt: new Date().toISOString().split("T")[0],
    };
    m.blog.unshift(post);
    return post;
  });

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin");
  return json({ ok: true, post: created });
}
