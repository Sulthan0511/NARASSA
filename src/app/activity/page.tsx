import { getDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ACTIVITY_CATEGORIES } from "@/lib/constants";
import type { Application } from "@/lib/types";
import ActivityCard from "@/components/ActivityCard";
import { EmptyState } from "@/components/ui";
import ActivityFilter from "@/components/ActivityFilter";

export const revalidate = 15;
export const metadata = { title: "Cari Kegiatan Relawan" };

const CAT_ORDER = ["Semua", ...ACTIVITY_CATEGORIES];

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    region?: string;
    time?: string;
    sort?: string;
  }>;
}) {
  const sp = await searchParams;
  const [db, user] = await Promise.all([getDB(), getSessionUser()]);
  const appStatusByActivity = new Map<string, Application["status"]>();
  if (user) {
    for (const app of db.applications) {
      if (app.userId === user.id) {
        appStatusByActivity.set(app.activityId, app.status);
      }
    }
  }

  const regionOf = (loc: string) => {
    const parts = loc.split(",").map((s) => s.trim());
    return parts.length > 1 ? parts[parts.length - 1] : loc;
  };

  const rawCats = Array.from(new Set(db.activities.map((a) => a.category)));
  const categories = [
    ...CAT_ORDER.filter((c) => c === "Semua" || rawCats.includes(c)),
    ...rawCats.filter((c) => !CAT_ORDER.includes(c)),
  ];
  const regions = Array.from(
    new Set(db.activities.map((a) => regionOf(a.location)))
  ).sort((a, b) => a.localeCompare(b, "id"));

  let items = [...db.activities];

  if (sp.category && sp.category !== "Semua")
    items = items.filter((a) => a.category.toLowerCase() === sp.category!.toLowerCase());
  if (sp.region && sp.region !== "Semua")
    items = items.filter((a) => regionOf(a.location) === sp.region);
  if (sp.time && sp.time !== "Semua") {
    const now = Date.now();
    items = items.filter((a) => {
      const diff = (+new Date(a.date + "T00:00:00") - now) / 86400000;
      if (sp.time === "lewat") return diff < 0;
      return diff >= 0 && diff <= Number(sp.time);
    });
  }
  if (sp.q) {
    const q = sp.q.toLowerCase();
    items = items.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.organizer.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    );
  }

  if (sp.sort === "terdekat")
    items.sort((a, b) => +new Date(a.date) - +new Date(b.date));
  else items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <div className="pb-20 bg-[#F6F8F5] min-h-screen">
      <ActivityFilter count={items.length} categories={categories} regions={regions} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {items.length === 0 ? (
          <EmptyState
            title="Tidak ada kegiatan yang cocok"
            hint="Coba ubah kata kunci, kategori, atau filter lainnya."
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((a) => (
              <ActivityCard
                key={a.id}
                item={a}
                applicationStatus={appStatusByActivity.get(a.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
