import { getAdminInitialData } from "@/lib/admin-data";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Kandidat Relawan — Admin NARASSA" };

export default async function AdminApplicationsPage() {
  const { initial } = await getAdminInitialData();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-[#142818] tracking-tight">Kandidat Relawan</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Daftar pendaftar yang menunggu verifikasi admin dan bukti bayar kegiatan berbayar.
        </p>
      </div>
      <AdminPanel initial={initial} fixedTab="applications" />
    </div>
  );
}
