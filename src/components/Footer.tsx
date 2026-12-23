import Link from "next/link";
import { Phone, Mail, Instagram, Facebook, Youtube, ArrowUpRight } from "lucide-react";

const NAV_LINKS: [string, string][] = [
  ["/activity", "Kegiatan Relawan"],
  ["/donation", "Program Donasi"],
  ["/blog", "Berita & Isu"],
  ["/attendance", "Tiket & Absensi QR"],
];


export default function Footer() {
  return (
    <footer className="bg-white text-slate-500 border-t border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Column 1 — Brand & Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-narassa-icon.svg"
                alt=""
                width={46}
                height={40}
                loading="lazy"
                className="h-10 w-auto"
              />
              <span className="font-black text-slate-900 text-lg">NARASSA</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Ruang bagi siapa pun yang ingin peduli, berkolaborasi, dan mewujudkan perubahan
              nyata melalui aksi sosial di seluruh Indonesia.
            </p>

          </div>

          {/* Column 2 — Quick Navigation */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-4">Navigasi</h4>
            <ul className="space-y-3">
              {NAV_LINKS.map(([href, label]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-slate-500 hover:text-brand transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-4">Kontak</h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:narassaindonesia@gmail.com"
                  className="text-sm text-slate-500 hover:text-brand transition-colors inline-flex items-center gap-2 break-all"
                >
                  <Mail className="w-4 h-4 shrink-0" /> narassaindonesia@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="tel:+622150889421"
                  className="text-sm text-slate-500 hover:text-brand transition-colors inline-flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 shrink-0" /> +62 21 5088 9421
                </a>
              </li>
                         </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-100 pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left text-xs text-slate-400 gap-2">
          <p>© 2026 NARASSA — Platform Social Community. Hak Cipta Dilindungi.</p>
          <div className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-[#1E7F3B] transition-colors">
              Kebijakan Privasi
            </Link>
            <Link href="/terms-of-service" className="hover:text-[#1E7F3B] transition-colors">
              Syarat &amp; Ketentuan
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
