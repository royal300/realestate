"use client";

import Link from "next/link";
import { Children, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Scroll-snap carousel that auto-advances right-to-left and pauses while the visitor interacts. */
export function Carousel({
  title,
  eyebrow,
  href,
  children,
  interval = 3800,
}: {
  title: string;
  eyebrow?: string;
  href?: string;
  children: React.ReactNode;
  interval?: number;
}) {
  const track = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const hovering = useRef(false);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const w = (card?.offsetWidth ?? 300) + 24;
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

  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="h-section mt-1">{title}</h2>
          </div>
          <div className="flex items-center gap-2">
            {href && (
              <Link href={href} className="mr-2 hidden text-sm font-semibold text-forest hover:underline sm:inline">
                View all
              </Link>
            )}
            <button onClick={() => manual(-1)} className="rounded-full border border-forest/20 p-2 text-forest hover:bg-forest hover:text-white" aria-label={`Previous ${title}`}>
              <ChevronLeft className="size-5" />
            </button>
            <button onClick={() => manual(1)} className="rounded-full border border-forest/20 p-2 text-forest hover:bg-forest hover:text-white" aria-label={`Next ${title}`}>
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
        <div
          ref={track}
          onMouseEnter={() => (hovering.current = true)}
          onMouseLeave={() => (hovering.current = false)}
          onFocus={() => (hovering.current = true)}
          onBlur={() => (hovering.current = false)}
          onPointerDown={() => (pausedUntil.current = Date.now() + 10_000)}
          onWheel={() => (pausedUntil.current = Date.now() + 10_000)}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-4 px-4 pt-1 pb-6 sm:mx-0 sm:scroll-px-0 sm:px-0"
        >
          {Children.map(children, (child) => (
            <div className="w-[82%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] lg:w-[calc((100%-72px)/4)]">{child}</div>
          ))}
        </div>
        {href && (
          <Link href={href} className="text-sm font-semibold text-forest hover:underline sm:hidden">
            View all →
          </Link>
        )}
      </div>
    </section>
  );
}
