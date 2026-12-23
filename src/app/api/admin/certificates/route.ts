import { revalidatePath } from "next/cache";
import { error, json, readBody } from "@/lib/api";
import { mutate, uid } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { toTitleCase } from "@/lib/format";
import type { Certificate } from "@/lib/types";

function upsertCertTemplateSetting(
  m: { settings: { key: string; value: unknown }[] },
  activityId: string,
  templateUrl: string
) {
  const existing = m.settings.find((s) => s.key === "activity_cert_templates");
  const currentMap =
    existing?.value && typeof existing.value === "object" && !Array.isArray(existing.value)
      ? { ...(existing.value as Record<string, string>) }
      : {};
  if (templateUrl) {
    currentMap[activityId] = templateUrl;
  } else {
    delete currentMap[activityId];
  }
  if (existing) existing.value = currentMap;
  else m.settings.push({ key: "activity_cert_templates", value: currentMap });
}

/**
 * PATCH /api/admin/certificates
 * Simpan atau perbarui desain template sertifikat untuk 1 kegiatan tanpa menerbitkan ulang.
 */
export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const b = await readBody<{ activityId?: string; templateUrl?: string }>(req);
  const activityId = (b.activityId || "").trim();
  const templateUrl = (b.templateUrl || "").trim();
  if (!activityId) return error("Pilih kegiatan terlebih dahulu.");

  const ok = await mutate((m) => {
    const act = m.activities.find((a) => a.id === activityId);
    if (!act) return false;
    act.certificateTemplate = templateUrl;
    upsertCertTemplateSetting(m, activityId, templateUrl);
    // Ikut perbarui templateUrl pada sertifikat kegiatan tersebut yang sudah terbit
    m.certificates.forEach((c) => {
      if (c.activityId === activityId || c.activityTitle === act.title) {
        c.templateUrl = templateUrl;
      }
    });
    return true;
  });

  if (!ok) return error("Kegiatan tidak ditemukan.", 404);
  revalidatePath("/certificates");
  revalidatePath("/admin/certificates");
  return json({ ok: true });
}

/**
 * POST /api/admin/certificates
 * Terbitkan sertifikat untuk semua peserta "Diterima" atau peserta tertentu (targetUserIds).
 */
export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return error("Akses admin diperlukan.", 403);

  const b = await readBody<{
    activityId?: string;
    templateUrl?: string;
    targetUserIds?: string[];
  }>(req);
  const activityId = (b.activityId || "").trim();
  if (!activityId) return error("Pilih kegiatan terlebih dahulu.");

  const result = await mutate((m) => {
    const act = m.activities.find((a) => a.id === activityId);
    if (!act) return { fail: "Kegiatan tidak ditemukan." } as const;

    const templateUrl = (b.templateUrl || act.certificateTemplate || "").trim();
    if (templateUrl) {
      act.certificateTemplate = templateUrl;
      upsertCertTemplateSetting(m, activityId, templateUrl);
    }

    const acceptedApps = m.applications.filter(
      (a) => a.activityId === activityId && a.status === "Diterima"
    );
    if (acceptedApps.length === 0) {
      return { fail: "Belum ada peserta berstatus Diterima pada kegiatan ini." } as const;
    }

    const filterIds =
      Array.isArray(b.targetUserIds) && b.targetUserIds.length > 0
        ? new Set(b.targetUserIds)
        : null;

    const targetApps = filterIds
      ? acceptedApps.filter((a) => filterIds.has(a.userId))
      : acceptedApps;

    if (targetApps.length === 0) {
      return { fail: "Pilih minimal satu peserta terlebih dahulu." } as const;
    }

    const userMap = new Map(m.users.map((u) => [u.id, u]));
    const dateIssued = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const todayIso = new Date().toISOString().split("T")[0];
    const year = new Date().getFullYear();

    let issuedCount = 0;
    let skippedCount = 0;

    for (const app of targetApps) {
      const existing = m.certificates.find(
        (c) =>
          c.userId === app.userId &&
          (c.activityId === activityId || c.activityTitle === act.title)
      );
      if (existing) {
        if (templateUrl) existing.templateUrl = templateUrl;
        skippedCount++;
        continue;
      }

      const targetUser = userMap.get(app.userId);
      const uniqueSuffix = `${Math.floor(1000 + Math.random() * 9000)}-${uid("").slice(-3).toUpperCase()}`;
      const cert: Certificate = {
        id: `CERT-NRS-${year}-${uniqueSuffix}`,
        userId: app.userId,
        activityId: act.id,
        recipientName: toTitleCase(targetUser?.name || app.name),
        activityTitle: act.title,
        organizer: act.organizer || admin.name,
        dateIssued,
        hoursCount: 0,
        role: "Volunteer",
        verificationCode: `NRS-VER-${Math.floor(100000 + Math.random() * 900000)}`,
        templateUrl: templateUrl || "",
      };
      m.certificates.unshift(cert);

      m.notifications.unshift({
        id: uid("nt-"),
        userId: app.userId,
        title: "E-Sertifikat terbit",
        body: `Sertifikat kegiatan "${act.title}" telah diterbitkan dan siap diunduh (PDF).`,
        type: "sistem",
        read: false,
        createdAt: todayIso,
      });
      issuedCount++;
    }

    return {
      ok: true as const,
      issuedCount,
      skippedCount,
      totalParticipants: targetApps.length,
      activityTitle: act.title,
    };
  });

  if ("fail" in result) return error(result.fail as string);

  revalidatePath("/certificates");
  revalidatePath("/admin/certificates");
  return json(result);
}
