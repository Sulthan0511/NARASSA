"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { ArrowRight, RotateCcw, Search} from "lucide-react";

function FilterInner({ categories, count }: { categories: string[]; count: number }) {
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(sp.get("q") || "");

  const activeCategory = sp.get("category") || "Semua";
  const hasFilter = sp.get("q") || (sp.get("category") && sp.get("category") !== "Semua");

  const push = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (!value || value === "Semua") params.delete(key);
    else params.set(key, value);
    router.push(`/blog?${params.toString()}`);
  };

  const reset = () => {
    setQ("");
    router.push("/blog");
  };

  return (
    <>
      {/* Dark Green Gradient Hero Header */}
      <section className="relative bg-gradient-to-br from-[#142818] via-[#1B3420] to-[#1E7F3B] -mt-[76px] pt-28 pb-12 sm:pt-32 sm:pb-14 px-4 sm:px-6 lg:px-8 rounded-b-[2rem] sm:rounded-b-[2.5rem] shadow-lg overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#65C947]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center space-y-5 relative z-10">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black text-white tracking-tight leading-tight">
              Berita &amp; Isu Lingkungan
            </h1>
            <p className="text-xs sm:text-sm text-white/80 max-w-xl mx-auto">
              Kabar ringkas, data riset, dan pembaruan ekologi terkini untuk aksi relawan.
            </p>
          </div>

          {/* Centered White Pill Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const params = new URLSearchParams(sp.toString());
              if (q) params.set("q", q);
              else params.delete("q");
              router.push(`/blog?${params.toString()}`);
            }}
            className="flex items-center bg-white rounded-full p-1.5 pl-4 shadow-xl max-w-2xl mx-auto border border-white/60 focus-within:ring-2 focus-within:ring-[#65C947]"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari artikel, topik ekologi, atau nama penulis..."
              className="w-full bg-transparent text-xs sm:text-sm px-3 py-2 focus:outline-none text-slate-800 placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white rounded-full text-xs font-bold shrink-0 inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <span>Cari</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Category Tabs at Top inside Hero */}
          <div className="w-full max-w-full overflow-x-auto no-scrollbar pt-1">
            <div className="inline-flex items-center justify-center gap-2 min-w-max px-2">
              {categories.map((c) => {
                const active = activeCategory === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => push("category", c)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                      active
                        ? "bg-white text-[#142818] shadow-md"
                        : "bg-white/10 border border-white/20 text-white/90 hover:bg-white/20"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Summary Bar Below Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-3 sm:px-4 flex flex-wrap gap-2.5 items-center justify-between shadow-2xs">
          <h2 className="text-sm sm:text-base font-black text-[#111813]">
            Berita &amp; Laporan Terpilih
          </h2>
          <div className="flex items-center gap-2">
            {hasFilter && (
              <button
                type="button"
                onClick={reset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
            
          </div>
        </div>
      </div>
    </>
  );
}

export default function BlogFilter({ categories, count }: { categories: string[]; count: number }) {
  return (
    <Suspense>
      <FilterInner categories={categories} count={count} />
    </Suspense>
  );
}
