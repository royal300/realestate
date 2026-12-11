import Link from "next/link";
import { LayoutGrid, List, X } from "lucide-react";
import { Filters, SortSelect } from "./Filters";
import { PropertyCard } from "./PropertyCard";
import { LABELS } from "@/lib/format";
import { getNav, searchProperties, SORTS, type SearchParams } from "@/lib/queries";

const CHIP_LABELS: Record<string, string> = {
  purpose: "Purpose", category: "Category", type: "Type", location: "Location", minPrice: "Min ₹", maxPrice: "Max ₹",
  minArea: "Min sq.ft", maxArea: "Max sq.ft", beds: "Beds", baths: "Baths", furnishing: "Furnishing", availability: "Availability",
};

/** Shared by /properties, /properties/for-*, /residential|commercial|land and /location/[slug]. */
export async function ListingPage({
  title,
  intro,
  basePath,
  preset = {},
  searchParams,
}: {
  title: string;
  intro?: string;
  basePath: string;
  preset?: SearchParams;
  searchParams: SearchParams;
}) {
  const params = { ...searchParams, ...preset };
  const [nav, res] = await Promise.all([getNav(), searchProperties(params)]);
  const view = searchParams.view === "list" ? "list" : "grid";

  const href = (patch: Record<string, string | null>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) for (const x of [v].flat()) if (x) q.append(k, x);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) q.delete(k);
      else q.set(k, v);
    }
    return `${basePath}${q.size ? `?${q}` : ""}`;
  };

  const names = new Map<string, string>([
    ...nav.categories.map((c) => [c.slug, c.name] as const),
    ...nav.categories.flatMap((c) => c.subcategories.map((s) => [s.slug, s.name] as const)),
    ...nav.locations.map((l) => [l.slug, l.name] as const),
    ...Object.entries({ ...LABELS.furnishing, ...LABELS.availability, buy: "Buy", rent: "Rent", lease: "Lease" }),
  ]);
  const chips = Object.entries(searchParams).filter(([k, v]) => k in CHIP_LABELS && v && !(k in preset));
  const amChips = [searchParams.am].flat().filter(Boolean).map((id) => nav.amenities.find((a) => String(a.id) === id)).filter(Boolean);

  return (
    <>
      <section className="border-b border-charcoal/8 bg-ivory">
        <div className="container-x py-10 sm:py-14">
          <h1 className="font-serif text-4xl text-charcoal sm:text-5xl">{title}</h1>
          {intro && <p className="mt-3 max-w-2xl text-muted">{intro}</p>}
        </div>
      </section>

      <div className="container-x grid gap-8 py-8 lg:grid-cols-[300px_1fr]">
        <div>
          <Filters
            key={JSON.stringify(searchParams)}
            categories={nav.categories}
            locations={nav.locations}
            amenities={nav.amenities}
            values={params}
            locked={Object.keys(preset)}
          />
        </div>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">
              <strong className="text-charcoal">{res.total}</strong> {res.total === 1 ? "property" : "properties"} found
            </p>
            <div className="flex items-center gap-2">
              <SortSelect value={res.sort} options={Object.entries(SORTS).map(([k, s]) => [k, s.label])} />
              <div className="flex rounded-lg border border-charcoal/15 p-0.5">
                <Link href={href({ view: null })} aria-label="Grid view" className={`rounded-md p-1.5 ${view === "grid" ? "bg-forest text-white" : "text-charcoal/60"}`}><LayoutGrid className="size-4" /></Link>
                <Link href={href({ view: "list" })} aria-label="List view" className={`rounded-md p-1.5 ${view === "list" ? "bg-forest text-white" : "text-charcoal/60"}`}><List className="size-4" /></Link>
              </div>
            </div>
          </div>

          {(chips.length > 0 || amChips.length > 0) && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              {chips.map(([k, v]) => (
                <Link key={k} href={href({ [k]: null, page: null })} className="flex items-center gap-1 rounded-full bg-sage/70 px-3 py-1 text-xs font-medium text-charcoal hover:bg-sage">
                  {CHIP_LABELS[k]}: {names.get(String(v)) ?? String(v)} <X className="size-3" />
                </Link>
              ))}
              {amChips.map((a) => (
                <span key={a!.id} className="rounded-full bg-sage/70 px-3 py-1 text-xs font-medium">{a!.name}</span>
              ))}
              <Link href={basePath} className="ml-1 text-xs font-semibold text-forest hover:underline">Clear all</Link>
            </div>
          )}

          {res.items.length ? (
            <div className={`grid grid-cols-2 gap-3 sm:gap-6 ${view === "list" ? "sm:grid-cols-1" : "xl:grid-cols-3"}`}>
              {res.items.map((p) => <PropertyCard key={p.id} p={p} layout={view} />)}
            </div>
          ) : (
            <div className="card px-6 py-16 text-center">
              <h2 className="font-serif text-2xl">No properties match these filters</h2>
              <p className="mt-2 text-muted">Try widening your budget or area, or clear the filters.</p>
              <Link href={basePath} className="btn btn-primary mt-6">Clear filters</Link>
            </div>
          )}

          {res.pages > 1 && (
            <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pagination">
              {Array.from({ length: res.pages }, (_, i) => i + 1).filter((n) => n === 1 || n === res.pages || Math.abs(n - res.page) <= 2).map((n) => (
                <Link
                  key={n}
                  href={href({ page: n === 1 ? null : String(n) })}
                  aria-current={n === res.page ? "page" : undefined}
                  className={`grid size-10 place-items-center rounded-lg text-sm font-semibold ${n === res.page ? "bg-forest text-white" : "border border-charcoal/15 hover:border-forest"}`}
                >
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
