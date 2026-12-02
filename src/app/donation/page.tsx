import { getDB } from "@/lib/db";
import DonationCard from "@/components/DonationCard";
import { EmptyState } from "@/components/ui";
import DonationFilter from "@/components/DonationFilter";

export const revalidate = 15;
export const metadata = { title: "Program Donasi Online & Galang Dana Terpercaya" };

export default async function DonationPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const db = await getDB();
  let items = [...db.donations];

  if (sp.category && sp.category !== "Semua") {
    if (sp.category === "Mendesak") {
      items = items.filter((d) => d.urgent || d.category.toLowerCase() === "mendesak");
    } else {
      items = items.filter((d) => d.category.toLowerCase() === sp.category!.toLowerCase());
    }
  }
  if (sp.q) {
    const q = sp.q.toLowerCase();
    items = items.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.organizer.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }
  if (sp.sort === "terbaru") items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  else if (sp.sort === "terdekat")
    items.sort((a, b) => +new Date(a.endDate) - +new Date(b.endDate));
  else if (sp.sort === "progress")
    items.sort((a, b) => b.collected / Math.max(1, b.target) - a.collected / Math.max(1, a.target));
  else items.sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <div className="pb-20 bg-[#F6F8F5] min-h-screen">
      <DonationFilter count={items.length} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {items.length === 0 ? (
          <EmptyState
            title="Tidak ada program donasi yang cocok"
            hint="Coba ubah kata kunci atau kategori."
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((d) => (
              <DonationCard key={d.id} item={d} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
