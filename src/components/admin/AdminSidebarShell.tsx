"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShieldCheck,
  CircleDollarSign,
  CalendarDays,
  FileText,
  Newspaper,
  Images,
  Award,
  Users,
  Wallet,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { api, toast } from "@/lib/client";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/verify", label: "Verifikasi Donasi", icon: ShieldCheck },
  { href: "/admin/donations", label: "Program Donasi", icon: CircleDollarSign },
  { href: "/admin/activities", label: "Kegiatan Relawan", icon: CalendarDays },
  { href: "/admin/applications", label: "Kandidat Relawan", icon: FileText },
  { href: "/admin/news", label: "Berita & Isu", icon: Newspaper },
  { href: "/admin/gallery", label: "Dokumentasi", icon: Images },
  { href: "/admin/certificates", label: "E-Sertifikat", icon: Award },
  { href: "/admin/users", label: "Pengguna", icon: Users },
  { href: "/admin/transactions", label: "Riwayat Transaksi", icon: Wallet },
];

export default function AdminSidebarShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close mobile sidebar drawer on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(item.href)
    ) || NAV_ITEMS[0];

  const handleLogout = async () => {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    toast("Berhasil keluar dari akun admin.");
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F3F6F3] flex">
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 shrink-0">
          <Link href="/admin" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-narassa-icon.svg" alt="NARASSA" className="h-8 w-auto" />
            <div className="leading-tight">
              <p className="font-black text-[#142818] text-sm tracking-tight">NARASSA</p>
              <p className="text-[10px] font-semibold text-slate-400">Admin Workspace</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#142818] text-white shadow-xs"
                    : "text-slate-600 hover:bg-[#EDF4EE] hover:text-[#142818]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Admin Account & Actions */}
        <div className="p-3 border-t border-slate-100 space-y-2 shrink-0">
          <div className="px-3 py-2.5 rounded-xl bg-[#F3F6F3] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#142818] text-white font-black text-xs flex items-center justify-center shrink-0">
              {adminName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{adminName}</p>
              <p className="text-[10px] text-slate-500 truncate">{adminEmail}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/"
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-[11px] font-bold text-slate-600 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Situs
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-[11px] font-bold text-rose-700 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar for Sidebar Toggle */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu sidebar"
              className="p-2 -ml-1.5 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-sm text-[#142818] truncate">
              {activeItem.label}
            </span>
          </div>
          <span className="w-8 h-8 rounded-full bg-[#142818] text-white font-black text-[11px] flex items-center justify-center shrink-0">
            {adminName.slice(0, 2).toUpperCase()}
          </span>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
