import Link from "next/link";
import { Award, BarChart3, ShieldCheck } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "100% Terverifikasi",
    desc: "Seluruh mitra komunitas dan program donasi telah melalui proses kurasi dan verifikasi resmi.",
  },
  {
    icon: Award,
    title: "E-Sertifikat Resmi",
    desc: "Relawan memperoleh e-sertifikat resmi dengan jam kontribusi sosial yang tervalidasi.",
  },
  {
    icon: BarChart3,
    title: "Laporan Berkala Publik",
    desc: "Penyaluran dana dan progres kegiatan lapangan dilaporkan secara terbuka kepada publik.",
  },
];

export default function CtaSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-gradient-to-br from-[#142818] via-[#1B3420] to-[#1E7F3B] text-white rounded-3xl p-8 sm:p-12 shadow-xl grid lg:grid-cols-12 gap-8 lg:gap-10 items-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#65C947]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3 pointer-events-none" />

        {/* Left CTA Copy */}
        <div className="lg:col-span-7 space-y-6 relative z-10">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
            Mari Tebarkan Kebaikan!
            <br />
            Jadilah Bagian dari Aksi Nyata Bersama{" "}
            <span className="text-[#65C947]">NARASSA.</span>
          </h2>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/auth/register"
              className="inline-flex items-center justify-center bg-white hover:bg-[#F6F8F5] text-[#142818] font-extrabold px-6 py-3 rounded-full text-sm transition-all shadow-md active:scale-[0.98]"
            >
              Daftar Jadi Relawan
            </Link>
            <Link
              href="/donation"
              className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3 rounded-full text-sm transition-all border border-white/25 backdrop-blur-sm active:scale-[0.98]"
            >
              Salurkan Donasi
            </Link>
          </div>
        </div>

        {/* Right Trust Strip */}
        <div className="lg:col-span-5 space-y-3 relative z-10">
          {TRUST_ITEMS.map((item) => (
            <div
              key={item.title}
              className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 flex items-center gap-3.5 hover:bg-white/15 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-[#65C947]/20 flex items-center justify-center text-[#65C947] shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm text-white">{item.title}</h3>
                <p className="text-xs text-slate-200/80 leading-relaxed line-clamp-2">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
