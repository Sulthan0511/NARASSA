"use client";

import { useEffect, useRef, useState } from "react";
import type { GalleryItem } from "@/lib/types";

function PhotoTile({
  src,
  alt,
  className,
  visible,
  delayMs,
}: {
  src: string;
  alt: string;
  className: string;
  visible: boolean;
  delayMs: number;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-100 shadow-sm transition-all duration-700 ease-out will-change-transform ${
        visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-[0.96]"
      } ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
      />
    </div>
  );
}

export default function GallerySection({ items }: { items: GalleryItem[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!items.length) return null;

  // Ambil maksimal 10 foto untuk kolase 5 kolom asimetris (mengulang jika < 8)
  const photos = items.slice(0, 10);
  const pick = (i: number) => photos[i % photos.length];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-14 sm:py-20 bg-gradient-to-br from-[#FBFDF7] via-white to-[#EDF7F3]"
    >
      {/* Decorative subtle wave lines & dot pattern matching editorial collage vibe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-4 sm:left-12 w-20 h-20 opacity-40"
        style={{
          backgroundImage: "radial-gradient(#1E7F3B 1.6px, transparent 1.6px)",
          backgroundSize: "12px 12px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#65C947]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12 relative z-10">
        {/* Centered clean heading */}
        <div
          className={`text-center space-y-2 transition-all duration-700 ease-out ${
            visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#1E7F3B]">
            Gallery
          </p>
          <h2 className="text-2xl sm:text-4xl font-black text-[#111813] tracking-tight">
            Rekam Jejak{" "}
            <span className="relative inline-block">
              Aksi Kami
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 -bottom-1 h-1.5 rounded-full bg-[#65C947]/50 -z-10"
              />
            </span>
          </h2>
        </div>

        {/* Desktop 5-Column Asymmetric Collage (zero text, zero popup) */}
        <div className="hidden lg:grid grid-cols-5 gap-4 items-center">
          {/* Column 1 */}
          <div className="space-y-4">
            <PhotoTile
              src={pick(0).image}
              alt="Dokumentasi kegiatan NARASSA 1"
              className="h-32"
              visible={visible}
              delayMs={0}
            />
            <PhotoTile
              src={pick(1).image}
              alt="Dokumentasi kegiatan NARASSA 2"
              className="h-56"
              visible={visible}
              delayMs={120}
            />
          </div>

          {/* Column 2 */}
          <div className="space-y-4">
            <PhotoTile
              src={pick(2).image}
              alt="Dokumentasi kegiatan NARASSA 3"
              className="h-64"
              visible={visible}
              delayMs={80}
            />
            <PhotoTile
              src={pick(3).image}
              alt="Dokumentasi kegiatan NARASSA 4"
              className="h-32"
              visible={visible}
              delayMs={200}
            />
          </div>

          {/* Column 3 */}
          <div className="space-y-4">
            <PhotoTile
              src={pick(4).image}
              alt="Dokumentasi kegiatan NARASSA 5"
              className="h-52"
              visible={visible}
              delayMs={140}
            />
            <PhotoTile
              src={pick(5).image}
              alt="Dokumentasi kegiatan NARASSA 6"
              className="h-36"
              visible={visible}
              delayMs={260}
            />
          </div>

          {/* Column 4 */}
          <div className="space-y-4">
            <PhotoTile
              src={pick(6).image}
              alt="Dokumentasi kegiatan NARASSA 7"
              className="h-32"
              visible={visible}
              delayMs={180}
            />
            <PhotoTile
              src={pick(7).image}
              alt="Dokumentasi kegiatan NARASSA 8"
              className="h-60"
              visible={visible}
              delayMs={300}
            />
          </div>

          {/* Column 5 */}
          <div className="space-y-4">
            <PhotoTile
              src={pick(8).image}
              alt="Dokumentasi kegiatan NARASSA 9"
              className="h-36"
              visible={visible}
              delayMs={220}
            />
            <PhotoTile
              src={pick(9).image}
              alt="Dokumentasi kegiatan NARASSA 10"
              className="h-56"
              visible={visible}
              delayMs={340}
            />
          </div>
        </div>

        {/* Mobile / Tablet Responsive Collage */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:hidden">
          {photos.slice(0, 6).map((item, idx) => (
            <PhotoTile
              key={`${item.id}-${idx}`}
              src={item.image}
              alt={`Dokumentasi kegiatan NARASSA ${idx + 1}`}
              className={idx % 3 === 0 ? "h-48 sm:h-60" : "h-36 sm:h-48"}
              visible={visible}
              delayMs={idx * 80}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
