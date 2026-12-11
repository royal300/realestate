import Link from "next/link";
import type { Metadata } from "next";
import { BadgeCheck, Compass, Handshake, Layers, MapPinned } from "lucide-react";
import { Carousel } from "@/components/Carousel";
import { HeroSlider } from "@/components/HeroSlider";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchBox } from "@/components/SearchBox";
import { BrandIcon } from "@/components/icons";
import { db } from "@/lib/db";
import { waLink } from "@/lib/format";
import { cardSelect, getNav, getSettings } from "@/lib/queries";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: { absolute: s.seo_title }, description: s.seo_description, alternates: { canonical: "/" } };
}

const published = { status: "PUBLISHED" } as const;
const recent = { publishedAt: "desc" } as const;

export default async function Home() {
  const [s, nav, banners, featured] = await Promise.all([
    getSettings(),
    getNav(),
    db.banner.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
    db.property.findMany({ where: { ...published, featured: true }, select: cardSelect, orderBy: recent, take: 6 }),
  ]);
  const subs = nav.categories.flatMap((c) => c.subcategories).filter((x) => x.showOnHome);
  const locs = nav.locations.filter((l) => l.showOnHome);
  const [bySub, byLoc] = await Promise.all([
    Promise.all(subs.map((x) => db.property.findMany({ where: { ...published, subcategoryId: x.id }, select: cardSelect, orderBy: recent, take: 8 }))),
    Promise.all(locs.map((l) => db.property.findMany({ where: { ...published, locationId: l.id }, select: cardSelect, orderBy: recent, take: 8 }))),
  ]);

  return (
    <>
      <HeroSlider slides={banners} />
      <div className="container-x relative z-10 -mt-28 sm:-mt-20">
        <SearchBox categories={nav.categories} locations={nav.locations} />
      </div>

      {featured.length > 0 && (
        <section className="container-x py-16 sm:py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Handpicked</p>
              <h2 className="h-section mt-1">Featured properties</h2>
            </div>
            <Link href="/properties?sort=featured" className="btn btn-outline">Browse all properties</Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <PropertyCard key={p.id} p={p} />)}
          </div>
        </section>
      )}

      <div className="bg-ivory/60">
        {subs.map((x, i) =>
          bySub[i].length ? (
            <Carousel key={x.id} eyebrow="Browse by type" title={x.name} href={`/properties?type=${x.slug}`}>
              {bySub[i].map((p) => <PropertyCard key={p.id} p={p} />)}
            </Carousel>
          ) : null,
        )}
      </div>

      <section className="container-x py-12">
        <div className="relative overflow-hidden rounded-2xl bg-forest px-6 py-12 sm:px-12 sm:py-16">
          <div className="absolute -top-24 -right-24 size-72 rounded-full border-[40px] border-white/5" aria-hidden />
          <div className="absolute -bottom-32 left-1/3 size-64 rounded-full border-[30px] border-beige/10" aria-hidden />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow">Talk to our property team</p>
              <h2 className="mt-2 font-serif text-3xl text-white sm:text-4xl">Looking for something specific? Tell us what you need.</h2>
              <p className="mt-3 text-white/75">Share your budget and preferred area — we&apos;ll shortlist properties that fit and arrange site visits at your convenience.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/properties" className="btn btn-light px-6 py-3">Explore properties</Link>
              <a href={waLink(s.whatsapp, "Hi RASA ESTATE, I'm looking for a property.")} target="_blank" rel="noopener noreferrer" className="btn border border-white/40 px-6 py-3 text-white hover:bg-white/10">
                <BrandIcon name="whatsapp" /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>

      {locs.map((l, i) =>
        byLoc[i].length ? (
          <Carousel key={l.id} eyebrow="Properties in" title={l.name} href={`/location/${l.slug}`}>
            {byLoc[i].map((p) => <PropertyCard key={p.id} p={p} />)}
          </Carousel>
        ) : null,
      )}

      <section className="bg-sage/40 py-16 sm:py-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Why RASA ESTATE</p>
            <h2 className="h-section mt-1">Property search, made straightforward</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              [BadgeCheck, "Checked listing details", "Every listing is reviewed by our team before it goes live, so the information you see is clear and complete."],
              [Layers, "Every kind of property", "Apartments, houses, villas, shops, offices, warehouses and land — for sale, rent or lease."],
              [MapPinned, "Local market knowledge", "We work across Kolkata, New Town, Salt Lake, Barasat and the wider North 24 Parganas."],
              [Compass, "Easy discovery", "Filter by budget, size, bedrooms, amenities and location to reach the right shortlist quickly."],
              [Handshake, "Direct enquiry support", "Call, WhatsApp or send an enquiry — you speak directly with our property team."],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof BadgeCheck;
              return (
                <div key={title as string} className="card p-6">
                  <span className="grid size-11 place-items-center rounded-lg bg-forest/8 text-forest"><I className="size-5" /></span>
                  <h3 className="mt-4 font-semibold">{title as string}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text as string}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
