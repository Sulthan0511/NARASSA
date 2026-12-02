import Link from "next/link";
import { getDB } from "@/lib/db";
import { formatDateId } from "@/lib/format";
import { EmptyState } from "@/components/ui";
import BlogFilter from "@/components/BlogFilter";
import { ArrowRight } from "lucide-react";

export const revalidate = 60;
export const metadata = { title: "Berita & Isu Lingkungan" };

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const db = await getDB();

  const rawCats = Array.from(new Set(db.blog.map((p) => p.category)));
  const categories = ["Semua", ...rawCats];
  const active = sp.category && sp.category !== "Semua" ? sp.category : "Semua";

  let posts = active === "Semua" ? [...db.blog] : db.blog.filter((p) => p.category === active);
  if (sp.q) {
    const q = sp.q.toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  return (
    <div className="pb-20 bg-[#F6F8F5] min-h-screen">
      <BlogFilter categories={categories} count={posts.length} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {posts.length === 0 ? (
          <EmptyState
            title="Belum ada berita yang cocok"
            hint="Coba ubah kata kunci atau pilih kategori lainnya."
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((p) => (
              <Link
                key={p.id}
                href={`/blog/${p.slug}`}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-md transition group flex flex-col"
              >
                <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-2.5 left-3 text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-white/90 text-[#142818]">
                    {p.category}
                  </span>
                </div>
                <div className="p-4 sm:p-5 space-y-2 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#4B5563] font-semibold">
                    <span>{formatDateId(p.createdAt)}</span>
                    <span className="truncate">{p.author}</span>
                  </div>
                  <h3 className="font-extrabold text-sm sm:text-[15px] text-[#111813] leading-snug line-clamp-2 group-hover:text-[#1E7F3B] transition-colors">
                    {p.title}
                  </h3>
                  <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-2">
                    {p.excerpt}
                  </p>
                  <span className="mt-auto pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-bold text-[#1E7F3B]">
                    Baca Lengkap <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
