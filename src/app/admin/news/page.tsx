import { getAdminInitialData } from "@/lib/admin-data";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Berita & Isu — Admin NARASSA" };

export default async function AdminNewsPage() {
  const { initial } = await getAdminInitialData();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-[#142818] tracking-tight">Berita &amp; Isu</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Kelola artikel berita perkembangan kegiatan relawan dan laporan donasi.
        </p>
      </div>
      <AdminPanel initial={initial} fixedTab="blog" />
    </div>
  );
}
