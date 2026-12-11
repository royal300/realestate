"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { imgSrc } from "@/lib/format";
import { PropImg } from "./PropImg";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [full, go]);

  if (!n) return <div className="aspect-[16/10] rounded-xl bg-sage" />;

  const arrows = (dark: boolean) =>
    n > 1 && (
      <>
        <button onClick={() => go(-1)} aria-label="Previous image" className={`absolute top-1/2 left-3 -translate-y-1/2 rounded-full p-2 ${dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/90 text-charcoal shadow hover:bg-white"}`}>
          <ChevronLeft className="size-5" />
        </button>
        <button onClick={() => go(1)} aria-label="Next image" className={`absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-2 ${dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white/90 text-charcoal shadow hover:bg-white"}`}>
          <ChevronRight className="size-5" />
        </button>
      </>
    );

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl bg-sage">
        <button onClick={() => setFull(true)} className="block aspect-[16/10] w-full" aria-label="Open full-screen gallery">
          <PropImg file={images[i]} alt={`${title} — photo ${i + 1}`} sizes="(min-width: 1024px) 66vw, 100vw" priority={i === 0} className="h-full w-full" />
        </button>
        {arrows(false)}
        <span className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md bg-charcoal/70 px-2.5 py-1 text-xs text-white">
          <Expand className="size-3.5" /> {i + 1} / {n}
        </span>
      </div>
      {n > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {images.map((f, idx) => (
            <button key={f} onClick={() => setI(idx)} aria-label={`Show photo ${idx + 1}`} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition sm:h-20 sm:w-28 ${idx === i ? "ring-forest" : "ring-transparent opacity-70 hover:opacity-100"}`}>
              <PropImg file={f} alt="" sizes="120px" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      {full && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/95" role="dialog" aria-modal="true" aria-label={`${title} photos`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgSrc(images[i], 1600)} alt={`${title} — photo ${i + 1}`} className="max-h-[88vh] max-w-[94vw] object-contain" />
          {arrows(true)}
          <button onClick={() => setFull(false)} aria-label="Close gallery" className="absolute top-4 right-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25">
            <X className="size-6" />
          </button>
          <span className="absolute bottom-5 text-sm text-white/70">{i + 1} / {n}</span>
        </div>
      )}
    </div>
  );
}
