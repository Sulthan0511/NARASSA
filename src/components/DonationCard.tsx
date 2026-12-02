import Link from "next/link";
import { Users, BadgeCheck } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { Donation } from "@/lib/types";
import DonateButton from "./DonateButton";

export default function DonationCard({
  item,
}: {
  item: Donation;
  showDays?: boolean;
}) {
  const pct = Math.min(100, Math.round((item.collected / Math.max(1, item.target)) * 100));
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col justify-between hover:shadow-md transition group">
      <div>
        <Link href={`/donation/${item.id}`} className="relative block h-44 overflow-hidden bg-slate-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          <span className="absolute bottom-2.5 left-3 text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-white/90 text-[#142818]">
            {item.category}
          </span>
        </Link>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#4B5563]">
            <span className="font-semibold truncate">{item.organizer}</span>
            {item.verified && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-[#1E7F3B] shrink-0">
                <BadgeCheck className="w-3.5 h-3.5" /> Terverifikasi
              </span>
            )}
          </div>

          <Link href={`/donation/${item.id}`} className="block">
            <h3 className="font-extrabold text-[#111813] text-sm sm:text-[15px] line-clamp-2 leading-snug group-hover:text-[#1E7F3B] transition-colors">
              {item.title}
            </h3>
          </Link>

          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-[#1E7F3B]">{formatRupiah(item.collected)}</span>
              <span className="text-slate-400 font-medium">Target {formatRupiah(item.target)}</span>
            </div>
            <div className="w-full bg-[#F6F8F5] h-2 rounded-full overflow-hidden border border-slate-200/70">
              <div
                className="bg-gradient-to-r from-[#1E7F3B] to-[#65C947] h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-[11px] text-[#4B5563] font-semibold">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#1E7F3B]" /> {item.donorsCount} Donatur
            </span>
            <span className="text-[#1E7F3B] font-extrabold">{pct}% tercapai</span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <DonateButton
          item={item}
          className="w-full py-2.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-sm transition cursor-pointer"
        />
      </div>
    </div>
  );
}
