import { getDB, getGalleryItems } from "@/lib/db";

export async function getAdminInitialData() {
  const db = await getDB({ fresh: true });
  const userMap = new Map(db.users.map((u) => [u.id, u]));

  return {
    db,
    initial: {
      applications: db.applications,
      txs: db.txs,
      certificates: db.certificates,
      users: db.users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        role: u.role,
        volunteerId: u.volunteerId,
        avatar: u.avatar || "",
        gender: u.gender || "",
        city: u.city || "",
        bio: u.bio || "",
        createdAt: u.createdAt,
      })),
      activities: db.activities.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        type: a.type,
        location: a.location,
        date: a.date,
        deadline: a.deadline,
        quota: a.quota,
        registered: a.registered,
        fee: a.fee ?? 0,
        driveUrl: a.driveUrl || "",
        description: a.description,
        absenCode: a.absenCode,
        image: a.image,
      })),
      donations: db.donations.map((d) => ({
        id: d.id,
        title: d.title,
        category: d.category,
        organizer: d.organizer,
        target: d.target,
        collected: d.collected,
        donorsCount: d.donorsCount,
        endDate: d.endDate,
        urgent: d.urgent,
        verified: d.verified,
        description: d.description,
        image: d.image,
      })),
      attendance: db.attendance.map((a) => {
        const u = userMap.get(a.userId);
        return {
          id: a.id,
          userId: a.userId,
          activityId: a.activityId,
          name: u?.name || "Relawan",
          volunteerId: u?.volunteerId || "-",
          checkInAt: a.checkInAt,
        };
      }),
      blog: db.blog,
      gallery: getGalleryItems(db),
    },
  };
}
