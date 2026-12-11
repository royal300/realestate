"use client";

import Link from "next/link";
import { Children, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

type Group = { label: string; href?: string; items: React.ReactNode };

/** Scroll-snap carousel that auto-advances right-to-left; optional tabs switch between listing groups. */
export function Carousel({
  title,
  eyebrow,
  href,
  children,
  groups,
  interval = 3800,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  children?: React.ReactNode;
  groups?: Group[];
  interval?: number;
}) {
  const all = groups ?? [{ label: title, href, items: children }];
  const [tab, setTab] = useState(0);
  const g = all[tab] ?? all[0];
  const track = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const hovering = useRef(false);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const w = (card?.offsetWidth ?? 300) + parseFloat(getComputedStyle(el).columnGap || "0");
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && el.scrollLeft <= 8) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * w, behavior: "smooth" });
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!hovering.current && Date.now() > pausedUntil.current && !document.hidden) step(1);
    }, interval);
    return () => clearInterval(id);
  }, [interval]);

  const manual = (dir: 1 | -1) => {
    pausedUntil.current = Date.now() + 10_000;
    step(dir);
  };
  const pick = (i: number) => {
    setTab(i);
    track.current?.scrollTo({ left: 0 });
  };

  const arrow = "grid size-10 place-items-center rounded-full border border-forest/15 bg-white/80 text-forest shadow-card backdrop-blur transition hover:bg-forest hover:text-white";

  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="h-section mt-1">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {g.href && (
              <Link href={g.href} className="mr-2 hidden items-center gap-1 text-sm font-semibold text-forest hover:underline sm:flex">
                View all <ArrowRight className="size-4" />
              </Link>
            )}
            <button onClick={() => manual(-1)} className={arrow} aria-label={`Previous ${title}`}><ChevronLeft className="size-5" /></button>
            <button onClick={() => manual(1)} className={arrow} aria-label={`Next ${title}`}><ChevronRight className="size-5" /></button>
          </div>
        </div>

        {groups && groups.length > 1 && (
          <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label={title}>
            {groups.map((x, i) => (
              <button
                key={x.label}
                role="tab"
                aria-selected={i === tab}
                onClick={() => pick(i)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  i === tab ? "bg-forest text-white shadow-lift" : "border border-charcoal/10 bg-white/70 text-charcoal/75 backdrop-blur hover:border-forest/40 hover:text-forest"
                }`}
              >
                {x.label}
              </button>
            ))}
          </div>
        )}

        <div
          key={tab}
          ref={track}
          onMouseEnter={() => (hovering.current = true)}
          onMouseLeave={() => (hovering.current = false)}
          onFocus={() => (hovering.current = true)}
          onBlur={() => (hovering.current = false)}
          onPointerDown={() => (pausedUntil.current = Date.now() + 10_000)}
          onWheel={() => (pausedUntil.current = Date.now() + 10_000)}
          role={groups ? "tabpanel" : undefined}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pt-1 pb-6 sm:mx-0 sm:gap-6 sm:scroll-px-0 sm:px-0"
        >
          {Children.map(g.items, (child, i) => (
            <div className="fade-up w-[calc((100%-12px)/2)] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]" style={{ animationDelay: `${Math.min(i, 4) * 70}ms` }}>
              {child}
            </div>
          ))}
        </div>
        {g.href && (
          <Link href={g.href} className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline sm:hidden">
            View all {groups ? g.label : ""} <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
