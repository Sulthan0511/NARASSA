import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { formatDateId } from "@/lib/format";

interface NewsSectionProps {
  featured?: BlogPost;
  sidePosts: BlogPost[];
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function NewsSection({ featured, sidePosts }: NewsSectionProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111813] tracking-tight">
            Berita &amp; Isu Lingkungan Aktual
          </h2>
          <p className="text-sm text-[#4B5563] mt-1.5 max-w-xl leading-relaxed">
            Laporan mendalam dari relawan dan penggiat ekologi di berbagai sudut nusantara.
          </p>
        </div>
        <Link
          href="/blog"
          className="text-sm font-bold text-[#1E7F3B] hover:text-[#142818] inline-flex items-center gap-1.5 shrink-0 group transition-colors"
        >
          <span>Baca Seluruh Artikel</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Featured Article (Left) */}
        {featured && (
          <Link
            href={`/blog/${featured.slug}`}
            className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 overflow-hidden card-hover flex flex-col group"
          >
            <div className="relative h-64 sm:h-80 overflow-hidden bg-slate-100">
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="inline-block text-[11px] font-extrabold tracking-wider text-white uppercase bg-red-600/90 backdrop-blur-sm px-3 py-1 rounded-full">
                  {featured.category}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-3 flex-1 flex flex-col">
              <p className="text-xs font-semibold text-[#4B5563]">
                {featured.category} · {formatDateId(featured.createdAt)}
              </p>
              <h3 className="font-black text-[#111813] text-xl sm:text-2xl leading-snug group-hover:text-[#1E7F3B] transition-colors">
                {featured.title}
              </h3>
              <p className="text-sm text-[#4B5563] leading-relaxed line-clamp-3 flex-1">
                {featured.excerpt}
              </p>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm mt-auto">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-[#DCF0E3] text-[#1E7F3B] flex items-center justify-center font-extrabold text-xs">
                    {initials(featured.author)}
                  </span>
                  <span className="font-bold text-[#111813] text-xs sm:text-sm">
                    {featured.author}
                  </span>
                </div>
                <span className="text-[#1E7F3B] font-bold inline-flex items-center gap-1.5 text-xs sm:text-sm group-hover:gap-2 transition-all">
                  Baca Lengkap <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Side Articles (Right) */}
        <div className="lg:col-span-5 space-y-4">
          {sidePosts.map((p) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="flex gap-4 bg-white rounded-2xl border border-slate-200/80 p-3.5 card-hover group items-center"
            >
              <div className="relative w-28 h-24 sm:w-32 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                <Image
                  src={p.image}
                  alt={p.title}
                  fill
                  sizes="128px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] text-[#4B5563] font-semibold">
                  <span className="text-[#1E7F3B] font-bold">{p.category}</span>
                  <span>·</span>
                  <span>{formatDateId(p.createdAt)}</span>
                </div>
                <h4 className="font-extrabold text-[#111813] text-sm leading-snug line-clamp-2 group-hover:text-[#1E7F3B] transition-colors">
                  {p.title}
                </h4>
                <p className="text-xs text-[#4B5563] line-clamp-2">{p.excerpt}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E7F3B] pt-0.5">
                  Pelajari Program <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
