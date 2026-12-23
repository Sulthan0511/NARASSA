import { error, json, readBody } from "@/lib/api";
import { mutate, uid } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const b = await readBody<{ ticketCode?: string; activityId?: string }>(req);
  const rawCode = (b.ticketCode || "").trim();
  const targetActivityId = (b.activityId || "").trim();

  if (!rawCode) return error("Kode tiket atau hasil scan QR wajib diisi.");

  const result = await mutate((m) => {
    let appId = "";
    let userIdFromQr = "";

    if (rawCode.startsWith("NARASSA-TICKET:")) {
      const parts = rawCode.split(":");
      if (parts.length !== 3) {
        return { fail: "Format QR tiket tidak dikenali." } as const;
      }
      appId = parts[1];
      userIdFromQr = parts[2];
    }

    const app = appId
      ? m.applications.find((a) => a.id === appId && a.userId === userIdFromQr)
      : m.applications.find((a) => {
          if (targetActivityId && a.activityId !== targetActivityId) return false;
          const u = m.users.find((x) => x.id === a.userId);
          return (
            a.id.toLowerCase() === rawCode.toLowerCase() ||
            (u?.volunteerId || "").toLowerCase() === rawCode.toLowerCase()
          );
        });

    if (!app) {
      return { fail: "Tiket peserta tidak ditemukan untuk kegiatan ini." } as const;
    }
    if (targetActivityId && app.activityId !== targetActivityId) {
      return { fail: "Tiket ini bukan untuk kegiatan yang sedang dipilih." } as const;
    }
    if (app.status !== "Diterima") {
      return {
        fail: `Tiket belum aktif. Status pendaftaran peserta: "${app.status}".`,
      } as const;
    }

    const act = m.activities.find((a) => a.id === app.activityId);
    if (!act) return { fail: "Kegiatan tidak ditemukan." } as const;

    const already = m.attendance.find(
      (x) => x.userId === app.userId && x.activityId === act.id
    );
    if (already) {
      return { fail: `${app.name} sudah melakukan check-in sebelumnya.` } as const;
    }

    const targetUser = m.users.find((u) => u.id === app.userId);
    const now = new Date();
    m.attendance.unshift({
      id: uid("at-"),
      userId: app.userId,
      activityId: act.id,
      checkInAt: now.toISOString(),
    });
    m.notifications.unshift({
      id: uid("nt-"),
      userId: app.userId,
      title: "Check-in berhasil",
      body: `Kehadiran Anda pada "${act.title}" telah dicatat oleh panitia.`,
      type: "relawan",
      read: false,
      createdAt: now.toISOString().split("T")[0],
    });

    return {
      ok: true as const,
      attendee: {
        name: targetUser?.name || app.name,
        volunteerId: targetUser?.volunteerId || "-",
        activityTitle: act.title,
        checkInAt: now.toISOString(),
      },
    };
  });

  if ("fail" in result) return error(result.fail as string);
  return json(result);
}
