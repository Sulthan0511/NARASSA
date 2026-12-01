"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

const CATS = [
  "Semua",
  "Mendesak",
  "Medis & Kesehatan",
  "Bencana Alam",
  "Pendidikan",
  "Panti & Yatim",
  "Rumah Ibadah",
  "Zakat & Wakaf",
  "Menolong Hewan",
  "Lingkungan",
  "Sosial",
];

const SORTS = [
  ["", "Paling Sesuai"],
  ["terdekat", "Deadline Terdekat"],
  ["terbaru", "Terbaru"],
  ["progress", "Progress Tertinggi"],
];

function FilterInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(sp.get("q") || "");

  const push = (key: string, value: string) => {
    const params = new URLSearchParams(sp.toString());
    if (!value || value === "Semua") params.delete(key);
    else params.set(key, value);
    router.push(`/donation?${params.toString()}`);
  };

  const activeCat = sp.get("category") || "Semua";
  const activeSort = sp.get("sort") || "";

  return (
    <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
      {/* Slider Kategori Horizontal (1 baris rapi, tanpa menumpuk) */}
      <div className="overflow-x-auto no-scrollbar scroll-smooth flex items-center gap-1.5 py-0.5">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => push("category", c)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 whitespace-nowrap cursor-pointer select-none ${
              activeCat === c
                ? "bg-brand text-white shadow-xs"
                : "bg-slate-50 border border-slate-200/70 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Baris Urutkan & Pencarian */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center sm:justify-between border-t border-slate-100 pt-3">
        <div className="overflow-x-auto no-scrollbar flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase text-slate-400 shrink-0 mr-1">
            Urutkan
          </span>
          {SORTS.map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => push("sort", v)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition shrink-0 whitespace-nowrap cursor-pointer ${
                activeSort === v
                  ? "bg-brand-light text-brand-dark border border-brand/40"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const params = new URLSearchParams(sp.toString());
            if (q) params.set("q", q);
            else params.delete("q");
            router.push(`/donation?${params.toString()}`);
          }}
          className="flex items-center bg-slate-100 border border-slate-200 rounded-xl p-1 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand shrink-0"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari program..."
            className="bg-transparent text-xs px-2.5 py-1 focus:outline-none w-full sm:w-44 text-slate-800"
          />
          <button
            type="submit"
            className="text-[11px] font-bold bg-brand hover:bg-brand-dark text-white px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
          >
            Cari
          </button>
        </form>
      </div>
    </div>
  );
}

export default function DonationFilter() {
  return (
    <Suspense>
      <FilterInner />
    </Suspense>
  );
}
