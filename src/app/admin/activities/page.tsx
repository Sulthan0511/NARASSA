import { getAdminInitialData } from "@/lib/admin-data";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kegiatan Relawan — Admin NARASSA" };

export default async function AdminActivitiesPage() {
  const { initial } = await getAdminInitialData();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-[#142818] tracking-tight">Kegiatan Relawan</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Kelola jadwal kegiatan, biaya partisipasi, link Drive dokumentasi, dan scanner tiket peserta.
        </p>
      </div>
      <AdminPanel initial={initial} fixedTab="activities" />
    </div>
  );
}
