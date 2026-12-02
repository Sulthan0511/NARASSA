import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import type { Activity } from "@/lib/types";
import { formatDateId } from "@/lib/format";

interface VolunteerSectionProps {
  activities: Activity[];
}

export default function VolunteerSection({ activities }: VolunteerSectionProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#111813] tracking-tight">
            Kegiatan Volunteer
          </h2>
          <p className="text-sm text-[#4B5563] mt-1.5 max-w-xl leading-relaxed">
            Segera daftarkan dirimu dan berkontribusi dalam berbagai aksi sosial bersama NARASSA.
          </p>
        </div>
        <Link
          href="/activity"
          className="text-sm font-bold text-[#1E7F3B] hover:text-[#142818] inline-flex items-center gap-1.5 shrink-0 group transition-colors"
        >
          <span>Lihat Semua Kegiatan</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {activities.map((act) => {
          const percent = Math.min(100, Math.round((act.registered / Math.max(1, act.quota)) * 100));
          return (
            <article
              key={act.id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden card-hover flex flex-col justify-between group"
            >
              <div>
                <Link href={`/activity/${act.id}`} className="relative block h-48 sm:h-52 overflow-hidden bg-slate-100">
                  <Image
                    src={act.image}
                    alt={act.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
                </Link>

                <div className="p-5 space-y-3">
                  <div className="text-xs text-[#4B5563] font-semibold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
                    <span className="truncate">{act.location}</span>
                  </div>

                  <Link href={`/activity/${act.id}`} className="block">
                    <h3 className="font-extrabold text-[#111813] text-base leading-snug line-clamp-2 group-hover:text-[#1E7F3B] transition-colors">
                      {act.title}
                    </h3>
                  </Link>

                  <p className="text-xs sm:text-sm text-[#4B5563] line-clamp-2 leading-relaxed">
                    {act.description}
                  </p>

                  {/* Quota Progress */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-semibold text-[#4B5563]">
                      <span>
                        {act.registered} / {act.quota} Relawan
                      </span>
                      <span className="font-extrabold text-[#1E7F3B]">{percent}%</span>
                    </div>
                    <div className="w-full bg-[#F6F8F5] h-2 rounded-full overflow-hidden border border-slate-200/60">
                      <div
                        className="bg-[#65C947] h-full rounded-full progress-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-[#4B5563] font-semibold">
                  <Calendar className="w-3.5 h-3.5 text-[#1E7F3B]" />
                  {formatDateId(act.date)}
                </span>
                <Link
                  href={`/activity/${act.id}`}
                  className="text-[#1E7F3B] font-bold hover:text-[#142818] inline-flex items-center gap-1 group/link transition-colors"
                >
                  <span>Lihat Detail</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
