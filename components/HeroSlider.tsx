"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { imgSrc, imgSrcSet } from "@/lib/format";

type Slide = { id: number; title: string; subtitle: string | null; ctaLabel: string | null; ctaUrl: string | null; image: string };

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((x) => (x + 1) % n), 6500);
    return () => clearTimeout(id);
  }, [i, n, paused]);

  if (!n) return <div className="h-[70vh] min-h-[520px] bg-forest" />;

  return (
    <section
      className="relative h-[78vh] min-h-[560px] max-h-[820px] overflow-hidden bg-charcoal"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {slides.map((s, idx) => (
        <div
          key={s.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={idx !== i}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc(s.image, 1600)}
            srcSet={imgSrcSet(s.image)}
            sizes="100vw"
            alt=""
            loading={idx === 0 ? "eager" : "lazy"}
            fetchPriority={idx === 0 ? "high" : undefined}
            className={`h-full w-full object-cover transition-transform duration-[8000ms] ease-out ${idx === i ? "scale-105" : "scale-100"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-charcoal/45 to-charcoal/10" />
          <div className="absolute inset-0 flex items-center pb-32 sm:pb-24">
            <div className="container-x">
              <div className={`max-w-2xl transition-all delay-200 duration-700 ${idx === i ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
                <p className="eyebrow">RASA ESTATE</p>
                <h1 className="mt-3 font-serif text-4xl leading-[1.08] text-white sm:text-6xl">{s.title}</h1>
                {s.subtitle && <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">{s.subtitle}</p>}
                {s.ctaLabel && s.ctaUrl && (
                  <Link href={s.ctaUrl} className="btn btn-light mt-7 px-6 py-3" tabIndex={idx === i ? 0 : -1}>
                    {s.ctaLabel}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {n > 1 && (
        <div className="absolute right-4 bottom-36 flex items-center gap-3 sm:right-8 sm:bottom-28">
          <button onClick={() => setI((i - 1 + n) % n)} className="rounded-full border border-white/40 p-2 text-white hover:bg-white/15" aria-label="Previous slide">
            <ChevronLeft className="size-5" />
          </button>
          <div className="flex gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setI(idx)}
                className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-white" : "w-3 bg-white/45"}`}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === i}
              />
            ))}
          </div>
          <button onClick={() => setI((i + 1) % n)} className="rounded-full border border-white/40 p-2 text-white hover:bg-white/15" aria-label="Next slide">
            <ChevronRight className="size-5" />
          </button>
        </div>
      )}
    </section>
  );
}
