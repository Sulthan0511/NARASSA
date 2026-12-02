"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronLeft, ChevronRight, Heart } from "lucide-react";
import type { Donation, PaymentAccount } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import DonateButton from "@/components/DonateButton";

interface DonationSectionProps {
  donations: Donation[];
  totalCount: number;
  accounts: PaymentAccount[];
}

export default function DonationSection({
  donations,
  totalCount,
  accounts,
}: DonationSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  if (donations.length === 0) return null;

  const n = donations.length;
  const activeDon = donations[activeIdx] || donations[0];

  const getOffset = (idx: number) => {
    let diff = idx - activeIdx;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    return diff;
  };

  const prev = () => setActiveIdx((i) => (i - 1 + n) % n);
  const next = () => setActiveIdx((i) => (i + 1) % n);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const dist = touchStartX.current - touchEndX.current;
    if (dist > 40) next();
    else if (dist < -40) prev();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <section className="py-14 sm:py-16 bg-[#F6F8F5] border-y border-slate-200/60 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Centered Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-black text-[#111813] tracking-tight leading-tight">
            Temukan donasi pilihan terpercaya berdasarkan hal yang Anda pedulikan
          </h2>
          <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed">
            Donasi tersalurkan 100% secara transparan, terverifikasi resmi, dan terpantau secara
            berkala hingga ke tangan mereka yang membutuhkan.
          </p>
        </div>

        {/* Showcase Track */}
        <div
          className="relative h-[430px] sm:h-[450px] flex items-center justify-center select-none"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {donations.map((don, idx) => {
            const offset = getOffset(idx);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const percent = Math.min(
              100,
              Math.round((don.collected / Math.max(1, don.target)) * 100)
            );

            let transformClass = "translate-x-0 scale-100 opacity-100 z-30 shadow-2xl";
            if (offset === -1) {
              transformClass =
                "-translate-x-[76%] sm:-translate-x-[86%] lg:-translate-x-[102%] scale-[0.83] opacity-90 hover:opacity-100 z-20 shadow-lg cursor-pointer";
            } else if (offset === 1) {
              transformClass =
                "translate-x-[76%] sm:translate-x-[86%] lg:translate-x-[102%] scale-[0.83] opacity-90 hover:opacity-100 z-20 shadow-lg cursor-pointer";
            } else if (offset === -2) {
              transformClass =
                "-translate-x-[145%] lg:-translate-x-[185%] scale-[0.70] opacity-40 z-10 pointer-events-none hidden sm:block";
            } else if (offset === 2) {
              transformClass =
                "translate-x-[145%] lg:translate-x-[185%] scale-[0.70] opacity-40 z-10 pointer-events-none hidden sm:block";
            } else if (absOffset > 2) {
              transformClass =
                (offset < 0 ? "-translate-x-[220%]" : "translate-x-[220%]") +
                " scale-[0.65] opacity-0 z-0 pointer-events-none";
            }

            return (
              <div
                key={don.id}
                onClick={() => !isCenter && setActiveIdx(idx)}
                className={`absolute w-[280px] sm:w-[320px] md:w-[350px] h-[410px] sm:h-[430px] rounded-3xl overflow-hidden bg-[#142818] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${transformClass} ${
                  isCenter ? "border-4 border-white" : "border border-white/25"
                }`}
              >
                <Image
                  src={don.image}
                  alt={don.title}
                  fill
                  sizes="(max-width: 640px) 280px, 350px"
                  className={`object-cover transition-transform duration-700 ease-out ${
                    isCenter ? "scale-100" : "scale-105"
                  }`}
                />

                {/* Top/Bottom gradient */}
                <div
                  className={`absolute inset-0 transition-opacity duration-700 bg-gradient-to-b from-[#142818]/75 via-[#142818]/20 to-[#142818]/85 ${
                    isCenter ? "opacity-100" : "opacity-0"
                  }`}
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-700 bg-gradient-to-t from-[#142818]/90 via-[#142818]/25 to-transparent ${
                    isCenter ? "opacity-0" : "opacity-100"
                  }`}
                />

                {/* TOP BADGES: Slide down from top when centered, slide up out when side */}
                <div
                  className={`absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCenter ? "translate-y-0" : "-translate-y-16 pointer-events-none"
                  }`}
                >
                  {(don.urgent || don.verified) ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-md text-white shadow-sm">
                      {don.urgent ? "Kebutuhan Mendesak" : "Terverifikasi"}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-[#1E7F3B] text-white shadow-sm">
                    <Heart className="w-3 h-3 fill-white" />
                    {don.donorsCount} donasi
                  </span>
                </div>

                {/* UNIFIED TITLE BLOCK: Physically slides UP from bottom (side) to top (center) & slides DOWN back to bottom */}
                <div
                  className={`absolute top-16 left-5 right-5 z-10 text-white transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCenter ? "translate-y-0" : "translate-y-[240px] sm:translate-y-[255px]"
                  }`}
                >
                  {/* Category Pill: sits right above title when on side, slides up/collapses when centered */}
                  <div
                    className={`overflow-hidden transition-all duration-500 ease-out ${
                      isCenter ? "max-h-0 mb-0" : "max-h-8 mb-2"
                    }`}
                  >
                    <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/25 backdrop-blur-md">
                      {don.category}
                    </span>
                  </div>

                  <Link
                    href={`/donation/${don.id}`}
                    onClick={(e) => {
                      if (!isCenter) e.preventDefault();
                    }}
                    className="block group"
                  >
                    <h3
                      className={`font-black leading-snug line-clamp-2 transition-all duration-500 ${
                        isCenter
                          ? "text-xl sm:text-2xl group-hover:text-[#65C947]"
                          : "text-sm sm:text-base"
                      }`}
                    >
                      {don.title}
                    </h3>
                  </Link>

                  {/* Organizer: slides open below title when centered, collapses when on side */}
                  <div
                    className={`overflow-hidden transition-all duration-500 ease-out ${
                      isCenter ? "max-h-8 mt-1.5" : "max-h-0 mt-0"
                    }`}
                  >
                    <p className="text-xs text-white/90 font-medium inline-flex items-center gap-1 line-clamp-1">
                      <span>{don.organizer}</span>
                      {don.verified && <BadgeCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                    </p>
                  </div>
                </div>

                {/* BOTTOM FLOATING DRAWER (FUNDS RAISED): Slides UP from bottom when centered, slides DOWN when side */}
                <div
                  className={`absolute bottom-4 left-4 right-4 z-10 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-lg space-y-2 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCenter ? "translate-y-0" : "translate-y-[135%] pointer-events-none"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-extrabold tracking-wider uppercase text-[#4B5563]">
                    <span>FUNDS RAISED / DANA TERKUMPUL</span>
                    <Link
                      href={`/donation/${don.id}`}
                      className="text-[#1E7F3B] hover:underline font-bold"
                    >
                      Detail
                    </Link>
                  </div>

                  <div className="w-full bg-[#F6F8F5] h-2 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="bg-[#1E7F3B] h-full rounded-full transition-all duration-700 ease-out"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-lg font-black text-[#111813] block leading-none">
                        {formatRupiah(don.collected)}
                      </span>
                      <span className="text-[10px] text-[#4B5563] font-medium">
                        dari target {formatRupiah(don.target)}
                      </span>
                    </div>
                    <span className="text-xs font-black text-[#1E7F3B] bg-[#DCF0E3] px-2.5 py-0.5 rounded-full">
                      {percent}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Left / Right Controls */}
          {n > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Program donasi sebelumnya"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#142818] flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Program donasi berikutnya"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#142818] flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <DonateButton
            item={activeDon}
            accounts={accounts}
            label={
              <span className="inline-flex items-center gap-2">
                <span>Mulai Donasi</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            }
            className="bg-[#1E7F3B] hover:bg-[#142818] text-white font-bold px-7 py-3 rounded-full text-sm transition-all shadow-md hover:shadow-lg cursor-pointer"
          />
          <Link
            href="/donation"
            className="text-sm font-bold text-[#111813] hover:text-[#1E7F3B] transition-colors"
          >
            Lihat Semua {totalCount > 24 ? `${totalCount}+` : "24+"} Program Penggalangan
          </Link>
        </div>
      </div>
    </section>
  );
}
