import { getAdminInitialData } from "@/lib/admin-data";
import AdminPanel from "@/components/AdminPanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Riwayat Transaksi — Admin NARASSA" };

export default async function AdminTransactionsPage() {
  const { initial } = await getAdminInitialData();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black text-[#142818] tracking-tight">Riwayat Transaksi</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Seluruh catatan transaksi donasi yang masuk ke platform NARASSA.
        </p>
      </div>
      <AdminPanel initial={initial} fixedTab="txs" />
    </div>
  );
}
