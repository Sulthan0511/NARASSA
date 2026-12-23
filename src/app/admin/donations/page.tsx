import { getAdminInitialData } from "@/lib/admin-data";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Program Donasi — Admin NARASSA" };

export default async function AdminDonationsPage() {
  const { initial } = await getAdminInitialData();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-[#142818] tracking-tight">Program Donasi</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Tambah, ubah, dan kelola seluruh kampanye donasi NARASSA.
        </p>
      </div>
      <AdminPanel initial={initial} fixedTab="donations" />
    </div>
  );
}
