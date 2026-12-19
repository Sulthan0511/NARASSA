/**
 * ============================================================================
 *  API ABSENSI RELAWAN
 *
 *  POST /api/attendance   body: { activityId, code }
 *    - code adalah isi QR absensi yang dibuat admin
 *      (payload QR: NARASSA:<activityId>:<code>, lihat AdminPanel -> QR Absen)
 *    - divalidasi: kegiatan ada, punya kode, kode harus COCOK
 *    - satu member hanya bisa absen sekali per kegiatan
 *    - data kehadiran langsung terlihat admin di modal "QR Absen" kegiatan itu
 *
 *  GET  /api/attendance   -> riwayat kehadiran milik member yang login
 * ============================================================================
 */
import { error, json, readBody } from "@/lib/api";
import { getDB, mutate, uid } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return error("Silakan login untuk absensi.", 401);

  const b = await readBody<{ activityId?: string; code?: string }>(req);
  const activityId = (b.activityId || "").trim();
  const code = (b.code || "").trim();

  if (!activityId) return error("Pilih kegiatan yang akan diabsen.");
  if (!code) return error("Kode absen dari QR belum dimasukkan.");

  const result = await mutate((m) => {
    const act = m.activities.find((a) => a.id === activityId);
    if (!act) return { fail: "Kegiatan tidak ditemukan." } as const;
    if (!act.absenCode)
      return { fail: "Kegiatan ini belum memiliki kode absen." } as const;
    if (act.absenCode.toUpperCase() !== code.toUpperCase())
      return { fail: "Kode absen tidak sesuai dengan kegiatan ini." } as const;

    const app = m.applications.find(
      (a) => a.activityId === act.id && a.userId === user.id
    );
    if (!app)
      return { fail: "Anda belum terdaftar pada kegiatan ini. Hanya peserta terdaftar yang dapat melakukan absensi." } as const;
    if (app.status !== "Diterima")
      return { fail: `Pendaftaran Anda berstatus "${app.status}". Hanya peserta yang sudah diterima yang dapat absen.` } as const;

    const already = m.attendance.find(
      (a) => a.userId === user.id && a.activityId === act.id
    );
    if (already)
      return { fail: `Anda sudah absen untuk kegiatan "${act.title}".` } as const;

    const now = new Date();
    m.attendance.unshift({
      id: uid("at-"),
      userId: user.id,
      activityId: act.id,
      checkInAt: now.toISOString(),
    });
    m.notifications.unshift({
      id: uid("nt-"),
      userId: user.id,
      title: "Kehadiran tercatat",
      body: `Absensi Anda untuk "${act.title}" berhasil dicatat.`,
      type: "relawan",
      read: false,
      createdAt: now.toISOString().split("T")[0],
    });
    return { ok: true as const, at: now.toISOString(), title: act.title };
  });

  if ("fail" in result) return error(result.fail as string);
  return json(result);
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return error("Silakan login.", 401);
  const db = await getDB();

  const { searchParams } = new URL(req.url);
  const activityId = (searchParams.get("activityId") || "").trim();

  if (activityId) {
    const act = db.activities.find((a) => a.id === activityId);
    if (!act) return error("Kegiatan tidak ditemukan.", 404);
    const userMap = new Map(db.users.map((u) => [u.id, u]));
    const attendees = db.attendance
      .filter((a) => a.activityId === activityId)
      .sort((a, b) => new Date(b.checkInAt).getTime() - new Date(a.checkInAt).getTime())
      .map((a) => {
        const u = userMap.get(a.userId);
        return {
          id: a.id,
          userId: a.userId,
          name: u?.name || "Relawan",
          volunteerId: u?.volunteerId || "-",
          avatar: u?.avatar || "",
          checkInAt: a.checkInAt,
        };
      });
    return json({
      activity: {
        id: act.id,
        title: act.title,
        date: act.date,
        location: act.location,
      },
      total: attendees.length,
      attendees,
    });
  }

  return json({ items: db.attendance.filter((a) => a.userId === user.id) });
}
