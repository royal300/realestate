import Link from "next/link";
import { Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import { formatArea, formatPrice, LABELS, placeName } from "@/lib/format";
import type { CardProperty } from "@/lib/queries";
import { PropImg } from "./PropImg";

export function PropertyCard({ p, layout = "grid" }: { p: CardProperty; layout?: "grid" | "list" }) {
  const list = layout === "list";
  return (
    <article
      className={`group card relative flex overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift ${
        list ? "flex-col sm:flex-row" : "h-full flex-col"
      }`}
    >
      <div className={`relative overflow-hidden ${list ? "aspect-[4/3] sm:aspect-auto sm:w-80 sm:shrink-0" : "aspect-[4/3]"}`}>
        <PropImg
          file={p.images[0]?.file}
          alt={p.title}
          className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-forest px-2 py-1 text-[11px] font-semibold tracking-wide text-white uppercase">
            For {LABELS.purpose[p.purpose]}
          </span>
          {p.featured && (
            <span className="rounded-md bg-beige px-2 py-1 text-[11px] font-semibold tracking-wide text-charcoal uppercase">
              Featured
            </span>
          )}
        </div>
        {p.isSample && (
          <span className="absolute right-3 bottom-3 rounded bg-charcoal/75 px-2 py-0.5 text-[10px] font-medium text-white">
            Sample listing
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold tracking-wide text-beige uppercase">{p.subcategory.name}</p>
        <h3 className="mt-1 line-clamp-2 text-base leading-snug font-semibold text-charcoal">
          <Link href={`/property/${p.slug}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          {placeName(p.location)}
        </p>

        <div className="mt-4 mb-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-charcoal/80">
          {p.subcategory.hasRooms && p.bedrooms != null && (
            <span className="flex items-center gap-1.5">
              <BedDouble className="size-4 text-forest/70" aria-hidden /> {p.bedrooms} Beds
            </span>
          )}
          {p.subcategory.hasRooms && p.bathrooms != null && (
            <span className="flex items-center gap-1.5">
              <Bath className="size-4 text-forest/70" aria-hidden /> {p.bathrooms} Baths
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <Maximize className="size-4 text-forest/70" aria-hidden /> {formatArea(p.area.toString(), p.areaUnit)}
          </span>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-charcoal/8 pt-4">
          <p className="text-lg font-bold whitespace-nowrap text-forest">{formatPrice(p.price?.toString(), p.priceType)}</p>
          <span className="text-sm font-semibold whitespace-nowrap text-forest/80 transition group-hover:text-forest">View details →</span>
        </div>
      </div>
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[4/3]" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton mt-6 h-5 w-1/3 rounded" />
      </div>
    </div>
  );
}
