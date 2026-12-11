"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

type Cat = { id: number; name: string; slug: string; subcategories: { slug: string; name: string; hasRooms: boolean }[] };
type Loc = { slug: string; name: string };

const BUDGETS = {
  SALE: [["0-2500000", "Under ₹25 Lakh"], ["2500000-5000000", "₹25 – 50 Lakh"], ["5000000-10000000", "₹50 Lakh – 1 Cr"], ["10000000-20000000", "₹1 – 2 Cr"], ["20000000-", "Above ₹2 Cr"]],
  RENT: [["0-10000", "Under ₹10,000"], ["10000-25000", "₹10k – 25k"], ["25000-50000", "₹25k – 50k"], ["50000-100000", "₹50k – 1 Lakh"], ["100000-", "Above ₹1 Lakh"]],
} as const;
const PURPOSES = [["SALE", "Buy", "for-sale"], ["RENT", "Rent", "for-rent"], ["LEASE", "Lease", "for-lease"]] as const;

export function SearchBox({ categories, locations }: { categories: Cat[]; locations: Loc[] }) {
  const router = useRouter();
  const [purpose, setPurpose] = useState<(typeof PURPOSES)[number][0]>("SALE");
  const [type, setType] = useState("");
  const sub = categories.flatMap((c) => c.subcategories).find((s) => s.slug === type);
  const showBeds = !type || sub?.hasRooms;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams();
    if (type) q.set("type", type);
    for (const k of ["location", "beds"]) if (f.get(k)) q.set(k, String(f.get(k)));
    const [min, max] = String(f.get("budget") || "-").split("-");
    if (Number(min) > 0) q.set("minPrice", min);
    if (max) q.set("maxPrice", max);
    const slug = PURPOSES.find((p) => p[0] === purpose)![2];
    router.push(`/properties/${slug}${q.size ? `?${q}` : ""}`);
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-5xl rounded-2xl border border-white/70 bg-white/85 p-4 shadow-lift backdrop-blur-xl sm:p-6" role="search">
      <div className="mb-4 flex gap-1 rounded-lg bg-ivory p-1 sm:inline-flex" role="tablist" aria-label="Looking for">
        {PURPOSES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={purpose === value}
            onClick={() => setPurpose(value)}
            className={`flex-1 rounded-md px-5 py-2 text-sm font-semibold transition sm:flex-none ${
              purpose === value ? "bg-forest text-white shadow" : "text-charcoal/70 hover:text-forest"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={`grid grid-cols-2 gap-3 ${showBeds ? "lg:grid-cols-[1.2fr_1.2fr_1fr_0.8fr_auto]" : "lg:grid-cols-[1.2fr_1.2fr_1fr_auto]"}`}>
        <div>
          <label htmlFor="sb-type" className="label">Property type</label>
          <select id="sb-type" className="input" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {categories.map((c) => (
              <optgroup key={c.id} label={c.name}>
                {c.subcategories.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sb-loc" className="label">Location</label>
          <select id="sb-loc" name="location" className="input" defaultValue="">
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l.slug} value={l.slug}>{l.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sb-budget" className="label">Budget</label>
          <select id="sb-budget" name="budget" className="input" defaultValue="" key={purpose === "SALE" ? "s" : "r"}>
            <option value="">Any budget</option>
            {BUDGETS[purpose === "SALE" ? "SALE" : "RENT"].map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        {showBeds && (
          <div>
            <label htmlFor="sb-beds" className="label">Bedrooms</label>
            <select id="sb-beds" name="beds" className="input" defaultValue="">
              <option value="">Any</option>
              {[1, 2, 3, 4].map((b) => (
                <option key={b} value={b}>{b === 4 ? "4+" : `${b}+`} BHK</option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" className="btn btn-primary col-span-2 self-end py-3 lg:col-span-1">
          <Search className="size-4" /> Search
        </button>
      </div>
    </form>
  );
}
