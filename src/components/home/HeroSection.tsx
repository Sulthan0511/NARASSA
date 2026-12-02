import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";

interface HeroSectionProps {
  slides: string[];
}

export default function HeroSection({ slides }: HeroSectionProps) {
  return (
    <section className="relative w-full overflow-hidden bg-[#142818] -mt-[76px] pt-28 pb-24 sm:pt-32 sm:pb-28 lg:pt-36 lg:pb-32">
      {/* Full-bleed tropical forest background */}
      <Image
        src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1920&q=80"
        alt="Latar hutan tropis NARASSA"
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#142818]/80 via-[#142818]/45 to-[#142818]/20 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#142818]/75 via-transparent to-[#142818]/30 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="md:col-span-6 space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black text-white tracking-tight leading-[1.08]">
              Nyalakan Aksi,
              <br />
              <span className="text-[#65C947]">Rangkul Asa.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-lg">
              NARASSA hadir sebagai wadah yang menghubungkan relawan dengan berbagai kegiatan
              sosial, pelestarian lingkungan, dan pemberdayaan masyarakat, serta mendorong aksi
              nyata yang transparan, berdampak, dan berkelanjutan.
            </p>

            <div className="pt-1">
              <Link
                href="/activity"
                className="inline-flex items-center gap-2.5 border-2 border-[#65C947] bg-[#142818]/60 hover:bg-[#1E7F3B] text-white font-bold px-6 py-3 rounded-full text-sm transition-all shadow-lg active:scale-[0.98]"
              >
                <span>Jelajahi Kegiatan</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Framed Carousel */}
          <div className="md:col-span-6 min-w-0 w-full">
            <HeroCarousel slides={slides} />
          </div>
        </div>
      </div>
    </section>
  );
}
