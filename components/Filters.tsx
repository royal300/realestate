"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";

type Cat = { id: number; name: string; slug: string; subcategories: { slug: string; name: string; hasRooms: boolean; hasBuilding: boolean }[] };
type Props = {
  categories: Cat[];
  locations: { slug: string; name: string }[];
  amenities: { id: number; name: string }[];
  values: Record<string, string | string[] | undefined>;
  locked: string[]; // params fixed by the page itself (e.g. category on /commercial)
};

const v1 = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function SortSelect({ options, value }: { options: [string, string][]; value: string }) {
  const router = useRouter();
  const path = usePathname();
  return (
    <select
      aria-label="Sort by"
      defaultValue={value}
      className="input w-auto py-2"
      onChange={(e) => {
        const q = new URLSearchParams(window.location.search);
        q.set("sort", e.target.value);
        q.delete("page");
        router.push(`${path}?${q}`, { scroll: false });
      }}
    >
      {options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
    </select>
  );
}

export function Filters({ categories, locations, amenities, values, locked }: Props) {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(v1(values.category));
  const [type, setType] = useState(v1(values.type));

  const cat = categories.find((c) => c.slug === category);
  const subs = cat ? cat.subcategories : categories.flatMap((c) => c.subcategories);
  const sub = subs.find((s) => s.slug === type);
  const rooms = sub ? sub.hasRooms : !cat || cat.subcategories.some((s) => s.hasRooms);
  const building = sub ? sub.hasBuilding : !cat || cat.subcategories.some((s) => s.hasBuilding);
  const amSel = new Set([values.am].flat().filter(Boolean) as string[]);

  function apply(form: HTMLFormElement) {
    const q = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (v && !locked.includes(k)) q.append(k, String(v));
    for (const k of ["sort", "view"]) if (v1(values[k])) q.set(k, v1(values[k]));
    router.push(`${path}${q.size ? `?${q}` : ""}`, { scroll: false });
  }

  const field = "space-y-1.5";
  const form = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(e.currentTarget);
        setOpen(false);
      }}
      onChange={(e) => {
        if (window.matchMedia("(min-width: 1024px)").matches && (e.target as HTMLElement).tagName === "SELECT") apply(e.currentTarget);
      }}
      className="space-y-5"
    >
      {!locked.includes("purpose") && (
        <div className={field}>
          <label className="label" htmlFor="f-purpose">Looking for</label>
          <select id="f-purpose" name="purpose" defaultValue={v1(values.purpose)} className="input">
            <option value="">Buy, rent or lease</option>
            <option value="buy">Buy</option>
            <option value="rent">Rent</option>
            <option value="lease">Lease</option>
          </select>
        </div>
      )}
      {!locked.includes("category") && (
        <div className={field}>
          <label className="label" htmlFor="f-cat">Category</label>
          <select id="f-cat" name="category" value={category} onChange={(e) => { setCategory(e.target.value); setType(""); }} className="input">
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
      )}
      <div className={field}>
        <label className="label" htmlFor="f-type">Property type</label>
        <select id="f-type" name="type" value={type} onChange={(e) => setType(e.target.value)} className="input">
          <option value="">All types</option>
          {subs.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
        </select>
      </div>
      {!locked.includes("location") && (
        <div className={field}>
          <label className="label" htmlFor="f-loc">Location</label>
          <select id="f-loc" name="location" defaultValue={v1(values.location)} className="input">
            <option value="">All locations</option>
            {locations.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}
          </select>
        </div>
      )}
      <fieldset>
        <legend className="label">Price (₹)</legend>
        <div className="grid grid-cols-2 gap-2">
          <input name="minPrice" type="number" min={0} inputMode="numeric" placeholder="Min" defaultValue={v1(values.minPrice)} className="input" aria-label="Minimum price" />
          <input name="maxPrice" type="number" min={0} inputMode="numeric" placeholder="Max" defaultValue={v1(values.maxPrice)} className="input" aria-label="Maximum price" />
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">Area (sq.ft)</legend>
        <div className="grid grid-cols-2 gap-2">
          <input name="minArea" type="number" min={0} inputMode="numeric" placeholder="Min" defaultValue={v1(values.minArea)} className="input" aria-label="Minimum area" />
          <input name="maxArea" type="number" min={0} inputMode="numeric" placeholder="Max" defaultValue={v1(values.maxArea)} className="input" aria-label="Maximum area" />
        </div>
      </fieldset>
      {rooms && (
        <div className="grid grid-cols-2 gap-2">
          <div className={field}>
            <label className="label" htmlFor="f-beds">Bedrooms</label>
            <select id="f-beds" name="beds" defaultValue={v1(values.beds)} className="input">
              <option value="">Any</option>
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </div>
          <div className={field}>
            <label className="label" htmlFor="f-baths">Bathrooms</label>
            <select id="f-baths" name="baths" defaultValue={v1(values.baths)} className="input">
              <option value="">Any</option>
              {[1, 2, 3].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </div>
        </div>
      )}
      {building && (
        <div className={field}>
          <label className="label" htmlFor="f-furn">Furnishing</label>
          <select id="f-furn" name="furnishing" defaultValue={v1(values.furnishing)} className="input">
            <option value="">Any</option>
            <option value="FURNISHED">Furnished</option>
            <option value="SEMI_FURNISHED">Semi-furnished</option>
            <option value="UNFURNISHED">Unfurnished</option>
          </select>
        </div>
      )}
      <div className={field}>
        <label className="label" htmlFor="f-avail">Availability</label>
        <select id="f-avail" name="availability" defaultValue={v1(values.availability)} className="input">
          <option value="">Any</option>
          <option value="READY_TO_MOVE">Ready to move</option>
          <option value="UNDER_CONSTRUCTION">Under construction</option>
          <option value="AVAILABLE_FROM">Available soon</option>
        </select>
      </div>
      {amenities.length > 0 && (
        <fieldset>
          <legend className="label">Amenities</legend>
          <div className="grid max-h-52 grid-cols-2 gap-x-2 gap-y-2 overflow-y-auto pr-1">
            {amenities.map((a) => (
              <label key={a.id} className="flex items-center gap-2 text-sm text-charcoal/80">
                <input type="checkbox" name="am" value={a.id} defaultChecked={amSel.has(String(a.id))} className="size-4 accent-forest" />
                {a.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <button type="submit" className="btn btn-primary w-full py-3">Apply filters</button>
    </form>
  );

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn btn-outline w-full lg:hidden">
        <SlidersHorizontal className="size-4" /> Filters
      </button>
      <aside className="card sticky top-24 hidden p-5 lg:block">{form}</aside>
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-charcoal/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div role="dialog" aria-modal="true" aria-label="Filters" className={`absolute inset-y-0 right-0 w-[88%] max-w-sm overflow-y-auto bg-white p-5 transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Filters</h2>
            <button onClick={() => setOpen(false)} aria-label="Close filters" className="rounded-lg p-1.5 hover:bg-ivory"><X className="size-5" /></button>
          </div>
          {open && form}
        </div>
      </div>
    </>
  );
}
