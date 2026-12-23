"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  CheckCircle2,
  QrCode,
  Users,
  RefreshCw,
  Ticket,
} from "lucide-react";

interface TicketItem {
  applicationId: string;
  activityId: string;
  title: string;
  date: string;
  location: string;
  organizer: string;
  qrPayload: string;
  checkedInAt: string | null;
}

interface AttendeeItem {
  id: string;
  userId: string;
  name: string;
  volunteerId: string;
  avatar?: string;
  checkInAt: string;
}

interface Props {
  tickets: TicketItem[];
  userName: string;
  volunteerId: string;
  currentUserId: string;
}

export default function AttendanceTabs({
  tickets,
  userName,
  volunteerId,
  currentUserId,
}: Props) {
  const [selectedId, setSelectedId] = useState(tickets[0]?.applicationId || "");
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [attendees, setAttendees] = useState<AttendeeItem[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);

  const activeTicket =
    tickets.find((t) => t.applicationId === selectedId) || tickets[0];

  // Generate QR Code untuk tiket aktif
  useEffect(() => {
    if (!activeTicket || qrMap[activeTicket.applicationId]) return;
    let mounted = true;
    (async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        const url = await QRCode.toDataURL(activeTicket.qrPayload, {
          width: 320,
          margin: 1,
          color: { dark: "#142818", light: "#ffffff" },
        });
        if (mounted) {
          setQrMap((prev) => ({ ...prev, [activeTicket.applicationId]: url }));
        }
      } catch {
        /* abaikan */
      }
    })();
    return () => {
      mounted = false;
    };
  }, [activeTicket, qrMap]);

  const fetchAttendees = async (actId: string, silent = false) => {
    if (!silent) setLoadingAttendees(true);
    try {
      const res = await fetch(`/api/attendance?activityId=${encodeURIComponent(actId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.attendees)) {
          setAttendees(data.attendees);
        }
      }
    } catch {
      /* abaikan error polling sementara */
    } finally {
      if (!silent) setLoadingAttendees(false);
    }
  };

  // Muat & auto-refresh daftar hadir kegiatan aktif
  useEffect(() => {
    if (!activeTicket?.activityId) return;
    void fetchAttendees(activeTicket.activityId);
    const timer = setInterval(() => {
      void fetchAttendees(activeTicket.activityId, true);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeTicket?.activityId]);

  if (!activeTicket) return null;

  const qrImg = qrMap[activeTicket.applicationId];
  const myLiveCheckin = attendees.find((a) => a.userId === currentUserId);
  const checkedInAt = myLiveCheckin?.checkInAt || activeTicket.checkedInAt;

  return (
    <div className="space-y-5">
      {/* Selector jika user punya lebih dari 1 tiket */}
      {tickets.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {tickets.map((t) => {
            const on = t.applicationId === activeTicket.applicationId;
            return (
              <button
                key={t.applicationId}
                type="button"
                onClick={() => setSelectedId(t.applicationId)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                  on
                    ? "bg-[#142818] text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span className="max-w-[180px] truncate">{t.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Boarding Pass / E-Tiket Card (KAI Access / Concert Style) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#142818] via-[#1B3420] to-[#1E7F3B] p-5 text-white space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#65C947]">
              E-Tiket Relawan NARASSA
            </span>
            <span
              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                checkedInAt
                  ? "bg-white text-[#142818]"
                  : "bg-white/15 border border-white/25 text-white"
              }`}
            >
              {checkedInAt ? "Sudah Hadir ✓" : "Siap Check-in"}
            </span>
          </div>
          <h2 className="font-black text-base sm:text-lg leading-snug">{activeTicket.title}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/80">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#65C947]" /> {activeTicket.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#65C947]" /> {activeTicket.location}
            </span>
          </div>
        </div>

        {/* Perforation Divider */}
        <div className="relative border-b border-dashed border-slate-200 px-5 py-3 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Nama Peserta</p>
            <p className="font-extrabold text-slate-900">{userName}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Volunteer ID</p>
            <p className="font-mono font-bold text-[#1E7F3B]">{volunteerId}</p>
          </div>
        </div>

        {/* QR Code Display */}
        <div className="p-6 text-center space-y-3">
          {qrImg ? (
            <div className="inline-block p-3 bg-white border-2 border-slate-100 rounded-2xl shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImg}
                alt={`QR Tiket ${activeTicket.title}`}
                className="w-52 h-52 sm:w-56 sm:h-56 mx-auto object-contain"
              />
            </div>
          ) : (
            <div className="w-52 h-52 mx-auto bg-slate-100 rounded-2xl animate-pulse flex items-center justify-center">
              <QrCode className="w-8 h-8 text-slate-300" />
            </div>
          )}

          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Kode Tiket (Cadangan Input Manual Panitia)
            </p>
            <p className="font-mono font-black text-sm text-slate-900 bg-slate-100 inline-block px-3 py-1 rounded-lg">
              {activeTicket.applicationId}
            </p>
          </div>

          {checkedInAt ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Tercatat hadir pada{" "}
                {new Date(checkedInAt).toLocaleString("id-ID", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ) : (
            <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
              Perlihatkan QR Code ini kepada panitia saat registrasi ulang di lokasi kegiatan.
            </p>
          )}
        </div>
      </div>

      {/* Live Daftar Hadir Kegiatan Ini */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-brand shrink-0" />
              <span>Peserta Hadir ({attendees.length})</span>
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Live
            </span>
          </div>
          <button
            type="button"
            onClick={() => void fetchAttendees(activeTicket.activityId)}
            disabled={loadingAttendees}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold rounded-lg inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAttendees ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {attendees.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Belum ada peserta yang check-in pada kegiatan ini.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {attendees.map((a) => {
              const isMe = a.userId === currentUserId;
              return (
                <li
                  key={a.id}
                  className={`py-2.5 flex items-center justify-between gap-3 text-xs ${
                    isMe ? "bg-emerald-50/50 -mx-2 px-2 rounded-lg" : ""
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {a.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.avatar}
                        alt={a.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-brand-soft text-brand-dark font-bold text-[11px] flex items-center justify-center shrink-0">
                        {a.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 truncate flex items-center gap-1.5">
                        <span className="truncate">{a.name}</span>
                        {isMe && (
                          <span className="text-[9px] font-extrabold bg-brand text-white px-1.5 py-0.5 rounded shrink-0">
                            Anda
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono">{a.volunteerId}</p>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0">
                    {new Date(a.checkInAt).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
