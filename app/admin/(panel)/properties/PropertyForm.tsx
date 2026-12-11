"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Eye, ImagePlus, Plus, Star, Trash2, X } from "lucide-react";
import { formatPrice, imgSrc, LABELS, placeName } from "@/lib/format";
import { saveProperty, type FormState } from "../../actions";

export type FormProperty = {
  id: number; title: string; slug: string; description: string; purpose: string; status: string; availability: string; featured: boolean;
  subcategoryId: number; locationId: number; price: string | null; priceType: string; negotiable: boolean; area: string; areaUnit: string;
  bedrooms: number | null; bathrooms: number | null; balconies: number | null; floorNo: number | null; totalFloors: number | null;
  furnishing: string | null; ageYears: number | null; address: string | null; showAddress: boolean; pincode: string | null; mapUrl: string | null;
  videoUrls: string[]; landmarks: { name: string; type: string; distance: string }[]; brochure: string | null;
  seoTitle: string | null; seoDescription: string | null; images: { id: number; file: string }[]; amenityIds: number[];
};
type Cat = { id: number; name: string; subcategories: { id: number; name: string; hasRooms: boolean; hasBuilding: boolean }[] };
type Loc = { id: number; name: string; city: string; district: string; state: string };
type Img = { key: string; id?: number; file?: string; blob?: File; url?: string };

const STEPS = ["Basic information", "Price & specifications", "Location", "Amenities", "Media", "SEO", "Preview & publish"];
const MAX_IMG = 10 * 1024 * 1024;

export function PropertyForm({ p, categories, locations, amenities }: { p: FormProperty | null; categories: Cat[]; locations: Loc[]; amenities: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProperty, {});
  const [step, setStep] = useState(0);
  const [subId, setSubId] = useState(p?.subcategoryId ?? 0);
  const [locId, setLocId] = useState(p?.locationId ?? 0);
  const [images, setImages] = useState<Img[]>(() => (p?.images ?? []).map((i) => ({ key: `e${i.id}`, id: i.id, file: i.file })));
  const [landmarks, setLandmarks] = useState(p?.landmarks ?? []);
  const [removeBrochure, setRemoveBrochure] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [summary, setSummary] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const sub = categories.flatMap((c) => c.subcategories).find((s) => s.id === subId);
  const loc = locations.find((l) => l.id === locId);
  useEffect(() => () => images.forEach((i) => i.url && URL.revokeObjectURL(i.url)), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (state.error) window.scrollTo({ top: 0, behavior: "smooth" }); }, [state]);

  function go(n: number) {
    if (n === STEPS.length - 1 && formRef.current) {
      const fd = new FormData(formRef.current);
      setSummary(Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>);
    }
    setStep(n);
    window.scrollTo({ top: 0 });
  }

  function addFiles(list: FileList | null) {
    setMediaError("");
    const files = [...(list ?? [])];
    const bad = files.find((f) => !/^image\/(jpeg|png|webp|avif)$/.test(f.type) || f.size > MAX_IMG);
    if (bad) return setMediaError(`${bad.name}: use JPG, PNG, WebP or AVIF under 10 MB.`);
    const pendingBytes = images.reduce((a, i) => a + (i.blob?.size ?? 0), 0) + files.reduce((a, f) => a + f.size, 0);
    if (pendingBytes > 50 * 1024 * 1024) return setMediaError("Please upload at most 50 MB of new photos per save.");
    setImages((cur) => [...cur, ...files.map((f, i) => ({ key: `n${Date.now()}${i}`, blob: f, url: URL.createObjectURL(f) }))]);
  }
  const move = (idx: number, to: number) =>
    setImages((cur) => {
      if (to < 0 || to >= cur.length) return cur;
      const next = [...cur];
      const [it] = next.splice(idx, 1);
      next.splice(to, 0, it);
      return next;
    });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const intent = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (intent === "PUBLISHED" || intent === "DRAFT") fd.set("status", intent);
    fd.delete("newImages");
    let n = 0;
    const order = images.map((i) => (i.blob ? (fd.append("newImages", i.blob), `n:${n++}`) : `e:${i.id}`));
    fd.set("imageOrder", JSON.stringify(order));
    fd.set("landmarks", JSON.stringify(landmarks));
    if (removeBrochure) fd.set("removeBrochure", "1");
    startTransition(() => action(fd));
  }

  const num = (name: keyof FormProperty, label: string, min = 0) => (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type="number" min={min} max={500} defaultValue={(p?.[name] as number | null) ?? ""} className="input" />
    </div>
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[220px_1fr]">
      {p && <input type="hidden" name="id" value={p.id} />}

      <ol className="flex gap-1 overflow-x-auto xl:flex-col" aria-label="Form steps">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => go(i)} aria-current={step === i ? "step" : undefined} className={`flex w-full shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm whitespace-nowrap ${step === i ? "bg-forest text-white" : "text-charcoal/75 hover:bg-white"}`}>
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${step === i ? "bg-white text-forest" : "bg-charcoal/8"}`}>{i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>

      <div className="card min-w-0 p-5 sm:p-8">
        {state.error && <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800" role="alert">{state.error}</p>}
        <h2 className="mb-6 font-serif text-2xl">{step + 1}. {STEPS[step]}</h2>

        {/* 1. Basic */}
        <div hidden={step !== 0} className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="title">Property title *</label>
            <input id="title" name="title" defaultValue={p?.title} maxLength={200} className="input" placeholder="e.g. Spacious 3 BHK Apartment near Barasat Station" />
          </div>
          <div>
            <label className="label" htmlFor="subcategoryId">Category / property type *</label>
            <select id="subcategoryId" name="subcategoryId" value={subId || ""} onChange={(e) => setSubId(Number(e.target.value))} className="input">
              <option value="">Select type</option>
              {categories.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  {c.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="purpose">Listing purpose *</label>
            <select id="purpose" name="purpose" defaultValue={p?.purpose ?? "SALE"} className="input">
              {Object.entries(LABELS.purpose).map(([k, v]) => <option key={k} value={k}>For {v}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="description">Description *</label>
            <textarea id="description" name="description" rows={8} defaultValue={p?.description} className="input" placeholder="Describe layout, condition, surroundings, connectivity…" />
          </div>
          <div>
            <label className="label" htmlFor="status">Property status</label>
            <select id="status" name="status" defaultValue={p?.status ?? "DRAFT"} className="input">
              {Object.entries(LABELS.status).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="availability">Availability</label>
            <select id="availability" name="availability" defaultValue={p?.availability ?? "READY_TO_MOVE"} className="input">
              {Object.entries(LABELS.availability).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="featured" defaultChecked={p?.featured} className="size-4 accent-forest" /> Show as featured property</label>
        </div>

        {/* 2. Price & specs */}
        <div hidden={step !== 1} className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="price">Price (₹)</label>
            <input id="price" name="price" type="number" min={0} step="any" defaultValue={p?.price ?? ""} className="input" placeholder="Blank = price on request" />
          </div>
          <div>
            <label className="label" htmlFor="priceType">Price type</label>
            <select id="priceType" name="priceType" defaultValue={p?.priceType ?? "TOTAL"} className="input">
              {Object.entries(LABELS.priceType).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium"><input type="checkbox" name="negotiable" defaultChecked={p?.negotiable} className="size-4 accent-forest" /> Negotiable</label>
          <div>
            <label className="label" htmlFor="area">Area *</label>
            <input id="area" name="area" type="number" min={0} step="any" defaultValue={p?.area ?? ""} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="areaUnit">Area unit</label>
            <select id="areaUnit" name="areaUnit" defaultValue={p?.areaUnit ?? "SQFT"} className="input">
              {Object.entries(LABELS.areaUnit).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="hidden sm:block" />
          {(!sub || sub.hasRooms) && (
            <>
              {num("bedrooms", "Bedrooms")}
              {num("bathrooms", "Bathrooms")}
              {num("balconies", "Balconies")}
            </>
          )}
          {(!sub || sub.hasBuilding) && (
            <>
              {num("floorNo", "Floor no. (0 = ground)")}
              {num("totalFloors", "Total floors")}
              {num("ageYears", "Property age (years)")}
              <div>
                <label className="label" htmlFor="furnishing">Furnishing</label>
                <select id="furnishing" name="furnishing" defaultValue={p?.furnishing ?? ""} className="input">
                  <option value="">Not applicable</option>
                  {Object.entries(LABELS.furnishing).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
            </>
          )}
          {sub && !sub.hasRooms && !sub.hasBuilding && <p className="text-sm text-muted sm:col-span-3">Room and building details don&apos;t apply to {sub.name}.</p>}
        </div>

        {/* 3. Location */}
        <div hidden={step !== 2} className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="locationId">Locality *</label>
            <select id="locationId" name="locationId" value={locId || ""} onChange={(e) => setLocId(Number(e.target.value))} className="input">
              <option value="">Select locality</option>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}, {l.city}</option>)}
            </select>
            <p className="mt-1.5 text-xs text-muted">Missing a locality? <Link href="/admin/locations" className="text-forest underline">Add it in Locations</Link>.</p>
          </div>
          <div className="rounded-lg bg-ivory px-4 py-3 text-sm">
            {loc ? <>Country: India · State: {loc.state}<br />District: {loc.district} · City: {loc.city}</> : <span className="text-muted">Country, state, district and city fill in from the locality.</span>}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="address">Full address</label>
            <input id="address" name="address" defaultValue={p?.address ?? ""} maxLength={300} className="input" />
            <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="showAddress" defaultChecked={p?.showAddress} className="size-4 accent-forest" /> Show full address publicly</label>
          </div>
          <div>
            <label className="label" htmlFor="pincode">PIN code</label>
            <input id="pincode" name="pincode" inputMode="numeric" maxLength={6} defaultValue={p?.pincode ?? ""} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="mapUrl">Google Maps link</label>
            <input id="mapUrl" name="mapUrl" defaultValue={p?.mapUrl ?? ""} maxLength={1000} className="input" placeholder="Paste a Google Maps link or embed code" />
            <p className="mt-1.5 text-xs text-muted">Tip: in Google Maps use Share → Embed a map → copy HTML for an exact pin.</p>
          </div>
          <div className="sm:col-span-2">
            <p className="label">Location advantages (nearby landmarks)</p>
            <div className="space-y-2">
              {landmarks.map((l, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto] gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]">
                  <input aria-label="Landmark name" value={l.name} onChange={(e) => setLandmarks(landmarks.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} placeholder="e.g. Barasat Railway Station" className="input" />
                  <input aria-label="Type" value={l.type} onChange={(e) => setLandmarks(landmarks.map((x, j) => (j === i ? { ...x, type: e.target.value } : x)))} placeholder="Type (Railway, School…)" className="input hidden sm:block" />
                  <input aria-label="Distance" value={l.distance} onChange={(e) => setLandmarks(landmarks.map((x, j) => (j === i ? { ...x, distance: e.target.value } : x)))} placeholder="Distance (1.2 km)" className="input hidden sm:block" />
                  <button type="button" onClick={() => setLandmarks(landmarks.filter((_, j) => j !== i))} className="rounded-lg px-2 text-red-600 hover:bg-red-50" aria-label="Remove landmark"><X className="size-4" /></button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setLandmarks([...landmarks, { name: "", type: "", distance: "" }])} className="btn btn-outline mt-3"><Plus className="size-4" /> Add landmark</button>
          </div>
        </div>

        {/* 4. Amenities */}
        <div hidden={step !== 3}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {amenities.map((a) => (
              <label key={a.id} className="flex items-center gap-2 rounded-lg border border-charcoal/10 px-3 py-2.5 text-sm has-[:checked]:border-forest has-[:checked]:bg-sage/30">
                <input type="checkbox" name="amenities" value={a.id} defaultChecked={p?.amenityIds.includes(a.id)} className="size-4 accent-forest" /> {a.name}
              </label>
            ))}
          </div>
          <label className="label mt-6" htmlFor="customAmenities">Add custom amenities</label>
          <input id="customAmenities" name="customAmenities" className="input" placeholder="Comma-separated, e.g. Rooftop Terrace, Solar Panels" />
        </div>

        {/* 5. Media */}
        <div hidden={step !== 4} className="space-y-8">
          <div>
            <p className="label">Photos (first photo is the cover / featured image)</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((img, i) => (
                <div key={img.key} className="group relative overflow-hidden rounded-lg border border-charcoal/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url ?? imgSrc(img.file!, 480)} alt="" className="aspect-[4/3] w-full object-cover" />
                  {i === 0 && <span className="absolute top-2 left-2 rounded bg-forest px-2 py-0.5 text-[11px] font-semibold text-white">Cover</span>}
                  <div className="flex justify-between bg-white p-1">
                    <div className="flex">
                      <button type="button" onClick={() => move(i, i - 1)} className="rounded p-1.5 hover:bg-ivory" aria-label="Move earlier"><ArrowUp className="size-4" /></button>
                      <button type="button" onClick={() => move(i, i + 1)} className="rounded p-1.5 hover:bg-ivory" aria-label="Move later"><ArrowDown className="size-4" /></button>
                      {i > 0 && <button type="button" onClick={() => move(i, 0)} className="rounded p-1.5 hover:bg-ivory" aria-label="Set as cover"><Star className="size-4" /></button>}
                    </div>
                    <button type="button" onClick={() => setImages(images.filter((x) => x.key !== img.key))} className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Remove photo"><Trash2 className="size-4" /></button>
                  </div>
                </div>
              ))}
              <label className="grid aspect-[4/3] cursor-pointer place-items-center rounded-lg border-2 border-dashed border-charcoal/15 text-sm text-muted hover:border-forest hover:text-forest">
                <span className="flex flex-col items-center gap-1"><ImagePlus className="size-6" /> Add photos</span>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
              </label>
            </div>
            {mediaError && <p className="mt-2 text-sm text-red-700" role="alert">{mediaError}</p>}
            <p className="mt-2 text-xs text-muted">JPG, PNG, WebP or AVIF, up to 10 MB each. Photos are resized and optimised automatically.</p>
          </div>
          <div>
            <label className="label" htmlFor="videoUrls">YouTube video links (one per line)</label>
            <textarea id="videoUrls" name="videoUrls" rows={3} defaultValue={p?.videoUrls.join("\n")} className="input" placeholder="https://www.youtube.com/watch?v=…" />
          </div>
          <div>
            <label className="label" htmlFor="brochure">Brochure (PDF, up to 10 MB)</label>
            {p?.brochure && !removeBrochure && (
              <p className="mb-2 text-sm">Current: <a href={p.brochure} target="_blank" className="text-forest underline">view brochure</a> · <button type="button" onClick={() => setRemoveBrochure(true)} className="text-red-700 underline">remove</button></p>
            )}
            <input id="brochure" name="brochure" type="file" accept="application/pdf" className="input" />
          </div>
        </div>

        {/* 6. SEO */}
        <div hidden={step !== 5} className="grid gap-5">
          <div>
            <label className="label" htmlFor="seoTitle">SEO title</label>
            <input id="seoTitle" name="seoTitle" maxLength={200} defaultValue={p?.seoTitle ?? ""} className="input" placeholder="Defaults to the property title" />
          </div>
          <div>
            <label className="label" htmlFor="seoDescription">Meta description</label>
            <textarea id="seoDescription" name="seoDescription" maxLength={320} rows={3} defaultValue={p?.seoDescription ?? ""} className="input" placeholder="Defaults to the start of the description" />
          </div>
          <div>
            <label className="label" htmlFor="slug">URL slug</label>
            <div className="flex items-center rounded-lg border border-charcoal/15 bg-ivory pl-3 text-sm text-muted">
              /property/<input id="slug" name="slug" defaultValue={p?.slug ?? ""} className="input rounded-l-none border-0" placeholder="auto-generated-from-title" />
            </div>
          </div>
          <p className="text-sm text-muted">Social sharing image: the cover photo is used automatically.</p>
        </div>

        {/* 7. Preview & publish */}
        <div hidden={step !== 6}>
          <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {[
              ["Title", summary.title],
              ["Type", sub?.name],
              ["Purpose", LABELS.purpose[summary.purpose as keyof typeof LABELS.purpose]],
              ["Price", formatPrice(summary.price || null, summary.priceType)],
              ["Area", summary.area && `${summary.area} ${LABELS.areaUnit[summary.areaUnit as keyof typeof LABELS.areaUnit]}`],
              ["Locality", loc && placeName(loc)],
              ["Photos", String(images.length)],
              ["Status after “Save”", LABELS.status[summary.status as keyof typeof LABELS.status]],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-charcoal/8 pb-2">
                <dt className="text-muted">{k}</dt>
                <dd className={`text-right font-medium ${v ? "" : "text-red-700"}`}>{v || "Missing"}</dd>
              </div>
            ))}
          </dl>
          {p ? (
            <Link href={`/admin/properties/${p.id}/preview`} target="_blank" className="btn btn-outline mt-6"><Eye className="size-4" /> Preview saved version</Link>
          ) : (
            <p className="mt-6 text-sm text-muted">Save as draft first to preview the property page before publishing.</p>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/8 pt-6">
          <div className="flex gap-2">
            {step > 0 && <button type="button" onClick={() => go(step - 1)} className="btn btn-outline">Back</button>}
            {step < STEPS.length - 1 && <button type="button" onClick={() => go(step + 1)} className="btn btn-outline">Next</button>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button name="intent" value="DRAFT" disabled={pending} className="btn btn-outline">Save as draft</button>
            <button name="intent" value="save" disabled={pending} className="btn btn-outline">Save</button>
            <button name="intent" value="PUBLISHED" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Publish"}</button>
          </div>
        </div>
      </div>
    </form>
  );
}
