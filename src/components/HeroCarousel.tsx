"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroCarouselProps {
  slides: string[];
  intervalMs?: number;
}

export default function HeroCarousel({
  slides,
  intervalMs = 5000,
}: HeroCarouselProps) {
  const total = slides.length;
  // Clone last slide at start and first slide at end for seamless infinite loop
  const track = total > 1 ? [slides[total - 1], ...slides, slides[0]] : slides;

  const [pos, setPos] = useState(total > 1 ? 1 : 0);
  const [animate, setAnimate] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);
  const lockRef = useRef(false);

  // Sync position when slides count changes
  useEffect(() => {
    setAnimate(false);
    setPos(total > 1 ? 1 : 0);
  }, [total]);

  // Re-enable CSS transition right after an instant clone jump
  useEffect(() => {
    if (!animate) {
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimate(true));
      });
      return () => cancelAnimationFrame(id);
    }
  }, [animate]);

  const next = useCallback(() => {
    if (total <= 1 || lockRef.current) return;
    lockRef.current = true;
    setAnimate(true);
    setPos((p) => p + 1);
  }, [total]);

  const prev = useCallback(() => {
    if (total <= 1 || lockRef.current) return;
    lockRef.current = true;
    setAnimate(true);
    setPos((p) => p - 1);
  }, [total]);

  const handleTransitionEnd = () => {
    lockRef.current = false;
    if (total <= 1) return;
    if (pos === 0) {
      setAnimate(false);
      setPos(total);
    } else if (pos === total + 1) {
      setAnimate(false);
      setPos(1);
    }
  };

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = setInterval(next, intervalMs);
    return () => clearInterval(timer);
  }, [isPaused, total, intervalMs, next]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 40) next();
    else if (distance < -40) prev();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const activeRealIndex =
    total <= 1 ? 0 : pos === 0 ? total - 1 : pos === total + 1 ? 0 : pos - 1;

  return (
    <div
      role="region"
      aria-label="Hero Image Slider"
      className="relative p-3 sm:p-4 rounded-[2rem] bg-[#243B28]/85 backdrop-blur-sm border border-white/15 shadow-2xl select-none w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
    >
      {/* Inner Rounded Image Viewport — Infinite Horizontal Slide Track */}
      <div className="relative rounded-2xl overflow-hidden h-64 sm:h-72 lg:h-[310px] bg-[#142818]">
        <div
          onTransitionEnd={handleTransitionEnd}
          className={`flex h-full w-full will-change-transform ${
            animate ? "transition-transform duration-500 ease-out" : "transition-none"
          }`}
          style={{ transform: `translateX(-${pos * 100}%)` }}
        >
          {track.map((src, i) => (
            <div key={i} className="relative w-full h-full shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`Aksi relawan NARASSA ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>

        {/* Slide Dots Indicator */}
        {total > 1 && (
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (lockRef.current) return;
                  setAnimate(true);
                  setPos(i + 1);
                }}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeRealIndex === i ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Circular Left / Right Controls */}
      {total > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Foto sebelumnya"
            className="absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-50 text-[#142818] flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Foto berikutnya"
            className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-slate-50 text-[#142818] flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </>
      )}
    </div>
  );
}
