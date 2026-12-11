import Link from "next/link";
import { Bath, BedDouble, Building2, CalendarDays, ChevronRight, FileDown, Layers, MapPin, Maximize, Phone, Sofa, Sun } from "lucide-react";
import { Carousel } from "./Carousel";
import { EnquiryForm } from "./EnquiryForm";
import { Gallery } from "./Gallery";
import { PropertyCard } from "./PropertyCard";
import { AmenityIcon, BrandIcon } from "./icons";
import { formatArea, formatPrice, LABELS, mapEmbedSrc, placeName, propertyCode, telLink, waLink, youtubeId } from "@/lib/format";
import type { CardProperty, FullProperty, Settings } from "@/lib/queries";

type Landmark = { name: string; type?: string; distance?: string };

export function PropertyView({ p, s, related, siteUrl }: { p: FullProperty; s: Settings; related: CardProperty[]; siteUrl: string }) {
  const code = propertyCode(p.id);
  const sub = p.subcategory;
  const place = placeName(p.location);
  const waText = `Hi ${s.site_name}, I'm interested in "${p.title}" (Property ID: ${code}). ${siteUrl}/property/${p.slug}`;
  const videos = ((p.videoUrls as string[] | null) ?? []).map(youtubeId).filter(Boolean) as string[];
  const landmarks = (p.landmarks as Landmark[] | null) ?? [];

  const specs: (readonly [React.ElementType, string, string | number | null | undefined])[] = [
    [Maximize, "Area", formatArea(p.area.toString(), p.areaUnit)],
    ...(sub.hasRooms
      ? ([
          [BedDouble, "Bedrooms", p.bedrooms],
          [Bath, "Bathrooms", p.bathrooms],
          [Sun, "Balconies", p.balconies],
        ] as const)
      : []),
    ...(sub.hasBuilding
      ? ([
          [Layers, "Floor", p.floorNo != null ? `${p.floorNo === 0 ? "Ground" : p.floorNo}${p.totalFloors ? ` of ${p.totalFloors}` : ""}` : p.totalFloors ? `${p.totalFloors} floors` : null],
          [Sofa, "Furnishing", p.furnishing && LABELS.furnishing[p.furnishing]],
          [CalendarDays, "Property age", p.ageYears != null ? (p.ageYears === 0 ? "New" : `${p.ageYears} yr${p.ageYears > 1 ? "s" : ""}`) : null],
        ] as const)
      : []),
    [Building2, "Availability", LABELS.availability[p.availability]],
  ];

  const details: [string, string | null | undefined][] = [
    ["Property ID", code],
    ["Listing type", `For ${LABELS.purpose[p.purpose]}`],
    ["Category", `${sub.category.name} · ${sub.name}`],
    ["Price", `${formatPrice(p.price?.toString(), p.priceType)}${p.negotiable ? " (negotiable)" : ""}`],
    ["Locality", place],
    ["District", `${p.location.district}, ${p.location.state}`],
    ["Address", p.showAddress ? [p.address, p.pincode].filter(Boolean).join(" – ") : null],
  ];

  return (
    <>
      <div className="container-x pt-6">
        <nav className="flex flex-wrap items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-forest">Home</Link>
          <ChevronRight className="size-3" />
          <Link href={`/${sub.category.slug}`} className="hover:text-forest">{sub.category.name}</Link>
          <ChevronRight className="size-3" />
          <Link href={`/location/${p.location.slug}`} className="hover:text-forest">{p.location.name}</Link>
          <ChevronRight className="size-3" />
          <span className="truncate text-charcoal/80">{p.title}</span>
        </nav>
      </div>

      <div className="container-x grid gap-10 py-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <Gallery images={p.images.map((i) => i.file)} title={p.title} />

          <div className="mt-8 flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-md bg-forest px-2.5 py-1 text-xs font-semibold text-white uppercase">For {LABELS.purpose[p.purpose]}</span>
                <span className="rounded-md bg-ivory px-2.5 py-1 text-xs font-semibold text-charcoal/80">{sub.name}</span>
                {p.featured && <span className="rounded-md bg-beige px-2.5 py-1 text-xs font-semibold uppercase">Featured</span>}
                {p.isSample && <span className="rounded-md bg-charcoal px-2.5 py-1 text-xs font-semibold text-white">Sample listing — for demonstration</span>}
              </div>
              <h1 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{p.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-muted"><MapPin className="size-4" /> {place}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-3xl font-bold text-forest">{formatPrice(p.price?.toString(), p.priceType)}</p>
              <p className="mt-1 text-xs text-muted">Property ID: {code}{p.negotiable ? " · Negotiable" : ""}</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {specs.filter(([, , v]) => v != null && v !== "").map(([Icon, label, value]) => (
              <div key={label} className="rounded-xl border border-charcoal/8 bg-ivory/50 p-4">
                <Icon className="size-5 text-forest" aria-hidden />
                <p className="mt-2 text-xs text-muted">{label}</p>
                <p className="font-semibold">{value}</p>
              </div>
            ))}
          </div>

          <section className="mt-10">
            <h2 className="font-serif text-2xl">About this property</h2>
            <div className="mt-3 space-y-3 leading-relaxed whitespace-pre-line text-charcoal/85">{p.description}</div>
          </section>

          <section className="mt-10">
            <h2 className="font-serif text-2xl">Property details</h2>
            <dl className="mt-4 grid overflow-hidden rounded-xl border border-charcoal/8 sm:grid-cols-2">
              {details.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-charcoal/8 px-4 py-3 text-sm sm:odd:border-r">
                  <dt className="text-muted">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {p.amenities.length > 0 && (
            <section className="mt-10">
              <h2 className="font-serif text-2xl">Amenities &amp; facilities</h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {p.amenities.map(({ amenity: a }) => (
                  <li key={a.id} className="flex items-center gap-3 rounded-lg bg-sage/35 px-3 py-2.5 text-sm font-medium">
                    <AmenityIcon name={a.icon} className="size-5 shrink-0 text-forest" aria-hidden /> {a.name}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {landmarks.length > 0 && (
            <section className="mt-10">
              <h2 className="font-serif text-2xl">Location advantages</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {landmarks.map((l, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-3 rounded-lg border border-charcoal/8 px-4 py-3 text-sm">
                    <span>
                      <span className="font-medium">{l.name}</span>
                      {l.type && <span className="ml-2 text-xs text-muted">{l.type}</span>}
                    </span>
                    {l.distance && <span className="shrink-0 font-semibold text-forest">{l.distance}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {videos.length > 0 && (
            <section className="mt-10">
              <h2 className="font-serif text-2xl">Video tour</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {videos.map((id) => (
                  <iframe
                    key={id}
                    src={`https://www.youtube-nocookie.com/embed/${id}`}
                    title={`${p.title} video`}
                    loading="lazy"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="aspect-video w-full rounded-xl bg-charcoal"
                  />
                ))}
              </div>
            </section>
          )}

          <section className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="font-serif text-2xl">Location</h2>
              {p.mapUrl && !p.mapUrl.includes("<iframe") && (
                <a href={p.mapUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-forest hover:underline">Open in Google Maps ↗</a>
              )}
            </div>
            <iframe
              src={mapEmbedSrc(p.mapUrl, `${p.location.name}, ${p.location.city}, ${p.location.state}`)}
              title={`Map of ${place}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="mt-4 h-80 w-full rounded-xl border-0 bg-sage"
            />
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <h2 className="font-serif text-2xl">Interested in this property?</h2>
            <p className="mt-1 text-sm text-muted">Our team will connect you with the listing broker or owner and arrange a visit.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <a href={telLink(s.phone)} className="btn btn-primary py-3"><Phone className="size-4" /> Call now</a>
              <a href={waLink(s.whatsapp, waText)} target="_blank" rel="noopener noreferrer" className="btn bg-[#1f9d55] py-3 text-white hover:bg-[#188247]">
                <BrandIcon name="whatsapp" /> WhatsApp
              </a>
            </div>
            {p.brochure && (
              <a href={p.brochure} download className="btn btn-outline mt-2 w-full py-3"><FileDown className="size-4" /> Download brochure</a>
            )}
            <div className="my-6 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-charcoal/10" /> or send an enquiry <span className="h-px flex-1 bg-charcoal/10" />
            </div>
            <EnquiryForm propertyId={p.id} defaultMessage={`I'm interested in ${p.title} (${code}). Please share more details.`} />
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <div className="mt-6 bg-ivory/60">
          <Carousel eyebrow="You may also like" title="Similar properties" interval={5000}>
            {related.map((r) => <PropertyCard key={r.id} p={r} />)}
          </Carousel>
        </div>
      )}
    </>
  );
}
