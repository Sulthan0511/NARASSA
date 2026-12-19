import Link from "next/link";
import { MapPin, Calendar } from "lucide-react";
import type { Activity, Application } from "@/lib/types";
import { formatRupiah } from "@/lib/format";
import RegisterButton from "./RegisterButton";

function shortDate(dateStr: string) {
  return new Date(dateStr + (dateStr.length === 10 ? "T00:00:00" : "")).toLocaleDateString(
    "id-ID",
    { weekday: "short", day: "numeric", month: "short", year: "numeric" }
  );
}

export default function ActivityCard({
  item,
  variant = "list",
  applicationStatus,
}: {
  item: Activity;
  variant?: "list" | "home";
  applicationStatus?: Application["status"];
}) {
  const pct = Math.min(100, Math.round((item.registered / Math.max(1, item.quota)) * 100));
  const remaining = Math.max(0, item.quota - item.registered);
  const full = remaining === 0;
  const critical = !full && remaining <= 5;

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col hover:shadow-md transition group">
      <Link href={`/activity/${item.id}`} className="relative block h-44 overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10 pointer-events-none" />

        {/* Top-right Quota Status Pill */}
        <span
          className={`absolute top-3 right-3 text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm ${
            full
              ? "bg-slate-900/90 text-white"
              : critical
              ? "bg-rose-600 text-white"
              : "bg-[#1E7F3B] text-white"
          }`}
        >
          {full ? "Kuota Penuh" : critical ? `Sisa ${remaining} Kuota` : "Buka"}
        </span>

        {/* Organizer at bottom-left */}
        <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold text-white/95 truncate drop-shadow">
          {item.organizer}
        </span>
      </Link>

      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <Link href={`/activity/${item.id}`}>
          <h3 className="font-extrabold text-[#111813] text-sm sm:text-[15px] line-clamp-2 leading-snug group-hover:text-[#1E7F3B] transition-colors">
            {item.title}
          </h3>
        </Link>

        {variant === "home" ? (
          <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-2">
            {item.description}
          </p>
        ) : (
          <div className="space-y-1.5 text-xs text-[#4B5563]">
            <p className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
              <span className="truncate">{shortDate(item.date)}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
              <span className="truncate">{item.location}</span>
            </p>
          </div>
        )}

        <div className="mt-auto pt-2 space-y-2">
          <div className="flex justify-between items-center text-[11px] font-bold">
            <span className="text-[#4B5563]">
              {(item.fee ?? 0) > 0 ? (
                <span className="text-[#1E7F3B] font-extrabold">{formatRupiah(item.fee!)}</span>
              ) : (
                "Gratis"
              )}
            </span>
            <span className={full || critical ? "text-rose-600" : "text-[#111813]"}>
              {item.registered}/{item.quota} ({pct}%)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex-1 bg-[#F6F8F5] h-2 rounded-full overflow-hidden border border-slate-200/70">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  full || critical
                    ? "bg-rose-500"
                    : "bg-gradient-to-r from-[#1E7F3B] to-[#65C947]"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            {variant !== "home" && (
              <RegisterButton
                item={item}
                label="Daftar"
                applicationStatus={applicationStatus}
                className="px-4 py-1.5 bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white font-bold text-xs rounded-lg shadow-xs transition shrink-0 cursor-pointer"
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
