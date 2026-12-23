import { revalidatePath } from "next/cache";
import { error, json, readBody } from "@/lib/api";
import { mutate } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);
  const { id } = await ctx.params;

  const b = await readBody<{
    title?: string;
    category?: string;
    author?: string;
    excerpt?: string;
    content?: string;
    image?: string;
  }>(req);

  if (b.title !== undefined && !b.title.trim()) return error("Judul berita wajib diisi.");
  if (b.content !== undefined && !b.content.trim()) return error("Isi berita wajib diisi.");

  const updatedSlug = await mutate((m) => {
    const post = m.blog.find((p) => p.id === id);
    if (!post) return null;
    if (b.title !== undefined) post.title = b.title.trim();
    if (b.category !== undefined && b.category.trim()) post.category = b.category.trim();
    if (b.author !== undefined && b.author.trim()) post.author = b.author.trim();
    if (b.excerpt !== undefined) post.excerpt = b.excerpt.trim();
    if (b.content !== undefined) post.content = b.content.trim();
    if (b.image !== undefined && b.image.trim()) post.image = b.image.trim();
    return post.slug;
  });

  if (!updatedSlug) return error("Berita tidak ditemukan.", 404);
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${updatedSlug}`);
  revalidatePath("/admin");
  return json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);
  const { id } = await ctx.params;

  const ok = await mutate((m) => {
    const before = m.blog.length;
    m.blog = m.blog.filter((p) => p.id !== id);
    return m.blog.length !== before;
  });

  if (!ok) return error("Berita tidak ditemukan.", 404);
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin");
  return json({ ok: true });
}
