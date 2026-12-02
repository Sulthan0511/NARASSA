"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Download, CalendarDays, Users } from "lucide-react";
import Link from "next/link";

interface Act {
  id: string;
  title: string;
  description?: string;
  date: string;
  deadline: string;
  location: string;
  organizer?: string;
  type: string;
  category: string;
  quota: number;
  registered: number;
}

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const DAY_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export default function CalendarView({ activities }: { activities: Act[] }) {
  const now = new Date();
  const todayIso = iso(now.getFullYear(), now.getMonth(), now.getDate());

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState<string>(todayIso);
  const [filter, setFilter] = useState("Semua Kegiatan");
  const [mine, setMine] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("narassa_my_activities");
      if (raw) setMine(JSON.parse(raw));
    } catch {}
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(activities.map((a) => a.category)));
    return ["Semua Kegiatan", "Diikuti Saya", ...unique];
  }, [activities]);

  const firstDay = new Date(year, month, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const filtered = useMemo(() => {
    if (filter === "Diikuti Saya") return activities.filter((a) => mine.includes(a.id));
    if (filter !== "Semua Kegiatan")
      return activities.filter((a) => a.category === filter);
    return activities;
  }, [activities, filter, mine]);

  const eventsOn = (dateStr: string) => {
    const list: { act: Act; kind: "agenda" | "deadline" }[] = [];
    filtered.forEach((a) => {
      if (a.date === dateStr) list.push({ act: a, kind: "agenda" });
      else if (a.deadline === dateStr) list.push({ act: a, kind: "deadline" });
    });
    return list;
  };

  const selectedEvents = eventsOn(selected);
  const selectedDate = new Date(selected + "T00:00:00");

  const shift = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m);
    setYear(y);
  };

  const goToday = () => {
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setSelected(todayIso);
  };

  const downloadBriefing = () => {
    const lines = [
      `BRIEFING AGENDA NARASSA`,
      `${DAY_FULL[selectedDate.getDay()]}, ${selectedDate.getDate()} ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}`,
      `${selectedEvents.length} inisiatif aksi sosial dijadwalkan berlangsung`,
      "",
      ...selectedEvents.map(
        (e, i) =>
          `${i + 1}. ${e.act.title}\n   Kategori: ${e.act.category}\n   Lokasi: ${e.act.location}\n   Kuota: ${e.act.registered}/${e.act.quota} relawan\n   Status: ${e.kind === "deadline" ? "Batas akhir pendaftaran" : "Pelaksanaan aksi"}`
      ),
      "",
      "Salam Aksi, NARASSA",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `briefing-agenda-${selected}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cellCls = (dateStr: string) => {
    const isSel = selected === dateStr;
    const isToday = dateStr === todayIso;
    const evs = eventsOn(dateStr);
    const hasDeadline = evs.some((e) => e.kind === "deadline");
    return [
      "relative w-full rounded-xl p-1.5 transition flex flex-col items-stretch min-h-[56px] sm:min-h-[82px] text-left cursor-pointer",
      isSel
        ? "bg-gradient-to-br from-[#142818] to-[#1E7F3B] text-white shadow-md"
        : evs.length
        ? hasDeadline
          ? "bg-rose-50/70 border border-rose-200/80 hover:bg-rose-100/70"
          : "bg-[#EDF7EF] border border-[#DCF0E3] hover:bg-[#DCF0E3]"
        : "bg-white border border-slate-100 hover:bg-slate-50",
      isToday && !isSel ? "ring-2 ring-[#1E7F3B]" : "",
    ].join(" ");
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Month Switcher + Category Pills */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-16 shadow-2xs">
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-[#F6F8F5] border border-slate-200/80 rounded-full p-1">
            <button
              type="button"
              onClick={() => shift(-1)}
              className="p-1.5 hover:bg-white rounded-full transition cursor-pointer"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft className="w-4 h-4 text-[#142818]" />
            </button>
            <h2 className="font-extrabold text-[#111813] text-xs sm:text-sm min-w-[130px] text-center px-2">
              {MONTHS[month]} {year}
            </h2>
            <button
              type="button"
              onClick={() => shift(1)}
              className="p-1.5 hover:bg-white rounded-full transition cursor-pointer"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight className="w-4 h-4 text-[#142818]" />
            </button>
          </div>
          <button
            type="button"
            onClick={goToday}
            className="px-3.5 py-2 bg-[#DCF0E3] text-[#142818] rounded-full text-xs font-bold hover:bg-[#1E7F3B] hover:text-white transition cursor-pointer"
          >
            Hari Ini
          </button>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 w-max">
            {categories.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  filter === f
                    ? "bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white shadow-xs"
                    : "bg-[#F6F8F5] border border-slate-200/70 text-[#4B5563] hover:bg-slate-100"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Left: Calendar Grid */}
        <div className="lg:col-span-8 bg-white p-4 sm:p-6 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3">
          <div className="grid grid-cols-7 text-center font-bold text-xs py-1">
            {DAYS.map((d, i) => (
              <span key={d} className={i === 6 ? "text-rose-500" : "text-slate-400"}>
                {d}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: offset }).map((_, i) => (
              <div key={`b-${i}`} className="rounded-xl bg-slate-50/60 min-h-[56px] sm:min-h-[82px]" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = iso(year, month, day);
              const evs = eventsOn(dateStr);
              const isSel = selected === dateStr;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelected(dateStr)}
                  className={cellCls(dateStr)}
                >
                  <span className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-extrabold ${
                        isSel ? "text-white" : "text-[#111813]"
                      }`}
                    >
                      {day}
                    </span>
                    {dateStr === todayIso && (
                      <span
                        className={`text-[7px] sm:text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                          isSel
                            ? "bg-white/25 text-white"
                            : "bg-[#1E7F3B] text-white"
                        }`}
                      >
                        Hari Ini
                      </span>
                    )}
                  </span>

                  <span className="hidden sm:flex flex-col gap-1 mt-1.5 w-full overflow-hidden">
                    {evs.slice(0, 2).map(({ act, kind }) => (
                      <span
                        key={act.id + kind}
                        className={`text-[9px] leading-tight font-bold px-1.5 py-0.5 rounded-md truncate ${
                          isSel
                            ? "bg-white/20 text-white"
                            : kind === "deadline"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-[#DCF0E3] text-[#142818]"
                        }`}
                        title={act.title}
                      >
                        {act.title}
                      </span>
                    ))}
                    {evs.length > 2 && (
                      <span className={`text-[9px] font-bold ${isSel ? "text-white/80" : "text-slate-400"}`}>
                        +{evs.length - 2} lagi
                      </span>
                    )}
                  </span>

                  <span className="sm:hidden flex gap-1 mt-1.5">
                    {evs.slice(0, 3).map(({ kind }, i) => (
                      <span
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSel ? "bg-white" : kind === "deadline" ? "bg-rose-500" : "bg-[#1E7F3B]"
                        }`}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Detail Agenda Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E7F3B]">
                  Detail Agenda
                </p>
                <h3 className="font-black text-[#111813] text-lg leading-tight mt-0.5">
                  {DAY_FULL[selectedDate.getDay()]}, {String(selectedDate.getDate()).padStart(2, "0")}{" "}
                  {MONTHS[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                </h3>
                <p className="text-xs text-[#4B5563] mt-1">
                  {selectedEvents.length > 0
                    ? `${selectedEvents.length} agenda dijadwalkan berlangsung`
                    : "Tidak ada agenda pada tanggal ini."}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#EDF7EF] text-[#1E7F3B] flex items-center justify-center shrink-0">
                <CalendarDays className="w-4 h-4" />
              </div>
            </div>

        
          </div>

          <div className="space-y-3">
            {selectedEvents.length > 0 ? (
              selectedEvents.map(({ act, kind }) => (
                <div
                  key={act.id + kind}
                  className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        kind === "deadline"
                          ? "bg-rose-50 text-rose-600 border border-rose-200"
                          : "bg-[#DCF0E3] text-[#142818]"
                      }`}
                    >
                      {kind === "deadline" ? "Batas Pendaftaran" : act.category}
                    </span>
                    <span className="text-[11px] font-bold text-[#4B5563] inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-[#1E7F3B]" />
                      {act.registered}/{act.quota}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-sm text-[#111813] leading-snug">
                      {act.title}
                    </h4>
                    {act.description && (
                      <p className="text-xs text-[#4B5563] line-clamp-2 mt-1 leading-relaxed">
                        {act.description}
                      </p>
                    )}
                  </div>

                  <div className="text-xs text-[#4B5563] space-y-1 pt-1 border-t border-slate-100">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1E7F3B] shrink-0" />
                      <span className="truncate">{act.location}</span>
                    </p>
                    {act.organizer && (
                      <p className="text-[11px] text-slate-500">Penyelenggara: {act.organizer}</p>
                    )}
                  </div>

                  <Link
                    href={`/activity/${act.id}`}
                    className="block w-full py-2.5 text-center bg-gradient-to-r from-[#142818] to-[#1E7F3B] hover:opacity-95 text-white text-xs font-bold rounded-xl shadow-sm transition"
                  >
                    Daftar Aksi Ini
                  </Link>
                </div>
              ))
            ) : (
              <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-200 text-center space-y-2">
                <p className="text-xs text-slate-400">
                  {filter === "Diikuti Saya"
                    ? "Anda belum terdaftar pada kegiatan apa pun."
                    : "Pilih tanggal bertanda hijau/merah untuk melihat detail agenda."}
                </p>
                {filter === "Diikuti Saya" && (
                  <Link
                    href="/activity"
                    className="inline-block px-4 py-2 bg-gradient-to-r from-[#142818] to-[#1E7F3B] text-white text-xs font-bold rounded-full"
                  >
                    Cari Kegiatan
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
