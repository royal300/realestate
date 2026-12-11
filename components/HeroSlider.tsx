"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { imgSrc, imgSrcSet } from "@/lib/format";

type Slide = { id: number; title: string; subtitle: string | null; ctaLabel: string | null; ctaUrl: string | null; image: string };

const DELAY = 6500;

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (n < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((x) => (x + 1) % n), DELAY);
    return () => clearTimeout(id);
  }, [i, n, paused]);

  if (!n) return <div className="h-[56vh] min-h-[440px] bg-forest" />;

  return (
    <section
      className="parallax-host relative h-[58vh] min-h-[460px] max-h-[620px] overflow-hidden bg-charcoal"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="parallax absolute -inset-y-[12%] inset-x-0">
        {slides.map((s, idx) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.id}
            src={imgSrc(s.image, 1600)}
            srcSet={imgSrcSet(s.image)}
            sizes="100vw"
            alt=""
            loading={idx === 0 ? "eager" : "lazy"}
            fetchPriority={idx === 0 ? "high" : undefined}
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out ${
              idx === i ? "scale-110 opacity-100 duration-[1200ms,9000ms]" : "scale-100 opacity-0 duration-[1200ms]"
            }`}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/50 to-charcoal/5" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-charcoal/70 to-transparent" />
      <div className="blob -top-24 -left-24 size-80 bg-forest/60" aria-hidden />

      <div className="absolute inset-0 flex items-center pb-24 sm:pb-20">
        <div className="container-x">
          {slides.map((s, idx) =>
            idx === i ? (
              <div key={s.id} className="fade-up max-w-2xl">
                <span className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
                  <span className="size-1.5 rounded-full bg-beige" /> RASA ESTATE
                </span>
                <h1 className="mt-4 font-serif text-[2.1rem] leading-[1.08] text-white sm:text-5xl lg:text-6xl">{s.title}</h1>
                {s.subtitle && <p className="mt-3 max-w-xl text-sm text-white/80 sm:text-lg">{s.subtitle}</p>}
                {s.ctaLabel && s.ctaUrl && (
                  <Link href={s.ctaUrl} className="btn btn-light group mt-6 px-6 py-3">
                    {s.ctaLabel} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </Link>
                )}
              </div>
            ) : null,
          )}
        </div>
      </div>

      {n > 1 && (
        <div className="absolute right-4 bottom-28 flex gap-2 sm:right-8 sm:bottom-24" role="group" aria-label="Choose slide">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setI(idx)}
              aria-label={`Slide ${idx + 1}: ${s.title}`}
              aria-current={idx === i}
              className={`relative h-10 w-14 overflow-hidden rounded-lg ring-2 transition sm:h-12 sm:w-20 ${idx === i ? "ring-white" : "opacity-60 ring-transparent hover:opacity-100"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgSrc(s.image, 480)} alt="" loading="lazy" className="h-full w-full object-cover" />
              {idx === i && !paused && (
                <span key={i} className="absolute inset-x-0 bottom-0 h-1 origin-left bg-beige" style={{ animation: `progress ${DELAY}ms linear both` }} />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
