import Link from "next/link";
import { Bath, BedDouble, MapPin, Maximize } from "lucide-react";
import { formatArea, formatPrice, LABELS, placeName } from "@/lib/format";
import type { CardProperty } from "@/lib/queries";
import { PropImg } from "./PropImg";

/** Compact on phones (two per row), roomier from `sm` up. */
export function PropertyCard({ p, layout = "grid" }: { p: CardProperty; layout?: "grid" | "list" }) {
  const list = layout === "list";
  return (
    <article
      className={`group card relative flex h-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift ${
        list ? "flex-col sm:h-auto sm:flex-row" : "flex-col"
      }`}
    >
      <div className={`relative overflow-hidden ${list ? "aspect-[4/3] sm:aspect-auto sm:w-80 sm:shrink-0" : "aspect-[4/3]"}`}>
        <PropImg
          file={p.images[0]?.file}
          alt={p.title}
          className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />
        <div className="absolute top-2 left-2 flex flex-wrap gap-1 sm:top-3 sm:left-3 sm:gap-1.5">
          <span className="rounded-md bg-forest/90 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white uppercase backdrop-blur sm:px-2 sm:py-1 sm:text-[11px]">
            For {LABELS.purpose[p.purpose]}
          </span>
          {p.featured && (
            <span className="rounded-md bg-beige px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-charcoal uppercase sm:px-2 sm:py-1 sm:text-[11px]">
              Featured
            </span>
          )}
          {p.isSample && (
            <span className="rounded-md bg-charcoal/75 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur sm:px-2 sm:py-1 sm:text-[11px]">
              Sample<span className="hidden sm:inline"> listing</span>
            </span>
          )}
        </div>
        <p className="absolute bottom-2 left-2 text-sm font-bold whitespace-nowrap text-white drop-shadow sm:bottom-3 sm:left-3 sm:text-lg">
          {formatPrice(p.price?.toString(), p.priceType)}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <p className="truncate text-[10px] font-semibold tracking-wide text-beige uppercase sm:text-xs">{p.subcategory.name}</p>
        <h3 className="mt-0.5 line-clamp-2 text-[13px] leading-snug font-semibold text-charcoal sm:mt-1 sm:text-base">
          <Link href={`/property/${p.slug}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-muted sm:mt-1.5 sm:text-sm">
          <MapPin className="size-3 shrink-0 sm:size-3.5" aria-hidden />
          <span className="truncate">{placeName(p.location)}</span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-charcoal/8 pt-2.5 text-[11px] text-charcoal/80 sm:mt-4 sm:gap-x-4 sm:pt-4 sm:text-sm">
          {p.subcategory.hasRooms && p.bedrooms != null && (
            <span className="flex items-center gap-1 sm:gap-1.5">
              <BedDouble className="size-3.5 text-forest/70 sm:size-4" aria-hidden /> {p.bedrooms}<span className="hidden sm:inline"> Beds</span>
            </span>
          )}
          {p.subcategory.hasRooms && p.bathrooms != null && (
            <span className="flex items-center gap-1 sm:gap-1.5">
              <Bath className="size-3.5 text-forest/70 sm:size-4" aria-hidden /> {p.bathrooms}<span className="hidden sm:inline"> Baths</span>
            </span>
          )}
          <span className="flex items-center gap-1 sm:gap-1.5">
            <Maximize className="size-3.5 text-forest/70 sm:size-4" aria-hidden /> {formatArea(p.area.toString(), p.areaUnit)}
          </span>        </div>
      </div>
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-[4/3]" />
      <div className="space-y-3 p-3 sm:p-5">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton mt-6 h-5 w-1/3 rounded" />
      </div>
    </div>
  );
}
