import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Compass, Handshake, Layers, MapPinned } from "lucide-react";
import { Carousel } from "@/components/Carousel";
import { HeroSlider } from "@/components/HeroSlider";
import { NearMe } from "@/components/NearMe";
import { PropertyCard } from "@/components/PropertyCard";
import { PropImg } from "@/components/PropImg";
import { SearchBox } from "@/components/SearchBox";
import { BrandIcon } from "@/components/icons";
import { db } from "@/lib/db";
import { imgSrc, waLink } from "@/lib/format";
import { cardSelect, getNav, getSettings } from "@/lib/queries";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: { absolute: s.seo_title }, description: s.seo_description, alternates: { canonical: "/" } };
}

const published = { status: "PUBLISHED" } as const;
const recent = { publishedAt: "desc" } as const;

export default async function Home() {
  const [s, nav, banners, featured, total] = await Promise.all([
    getSettings(),
    getNav(),
    db.banner.findMany({ where: { active: true }, orderBy: { sort: "asc" } }),
    db.property.findMany({ where: { ...published, featured: true }, select: cardSelect, orderBy: recent, take: 6 }),
    db.property.count({ where: published }),
  ]);
  const subs = nav.categories.flatMap((c) => c.subcategories).filter((x) => x.showOnHome);
  const locs = nav.locations.filter((l) => l.showOnHome);
  const [bySub, byLoc, catTiles] = await Promise.all([
    Promise.all(subs.map((x) => db.property.findMany({ where: { ...published, subcategoryId: x.id }, select: cardSelect, orderBy: recent, take: 8 }))),
    Promise.all(locs.map((l) => db.property.findMany({ where: { ...published, locationId: l.id }, select: cardSelect, orderBy: recent, take: 8 }))),
    Promise.all(
      nav.categories.map((c) => {
        const inCat = { ...published, subcategory: { categoryId: c.id } };
        return Promise.all([
          db.property.count({ where: inCat }),
          db.propertyImage.findFirst({ where: { sort: 0, property: inCat }, orderBy: { property: { featured: "desc" } }, select: { file: true } }),
        ]);
      }),
    ),
  ]);
  const cards = (list: typeof featured) => list.map((p) => <PropertyCard key={p.id} p={p} />);
  const typeGroups = subs.flatMap((x, i) => (bySub[i].length ? [{ label: x.name, href: `/properties?type=${x.slug}`, items: cards(bySub[i]) }] : []));
  const locGroups = locs.flatMap((l, i) => (byLoc[i].length ? [{ label: l.name, href: `/location/${l.slug}`, items: cards(byLoc[i]) }] : []));
  const bandImage = (banners[1] ?? banners[0])?.image;

  return (
    <>
      <HeroSlider slides={banners} />
      <div className="container-x relative z-10 -mt-24 sm:-mt-16">
        <SearchBox categories={nav.categories} locations={nav.locations} />
      </div>

      {/* Category tiles */}
      <section className="container-x pt-14 sm:pt-20">
        <div className="reveal mb-8 text-center">
          <p className="eyebrow">What are you looking for?</p>
          <h2 className="h-section mt-1">Explore by category</h2>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          {nav.categories.map((c, i) => (
            <Link key={c.id} href={`/${c.slug}`} className="reveal group relative isolate aspect-[3/4] overflow-hidden rounded-2xl bg-forest shadow-card sm:aspect-[4/3]">
              <PropImg file={catTiles[i][1]?.file} alt="" sizes="(min-width: 640px) 33vw, 33vw" className="absolute inset-0 -z-10 h-full w-full transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" />
              <div className="flex h-full flex-col justify-end p-3 sm:p-6">
                <span className="glass mb-2 self-start rounded-full px-2 py-0.5 text-[10px] font-semibold text-white sm:px-3 sm:py-1 sm:text-xs">
                  {catTiles[i][0]} {catTiles[i][0] === 1 ? "listing" : "listings"}
                </span>
                <h3 className="font-serif text-lg text-white sm:text-3xl">{c.name}</h3>
                <p className="mt-1 hidden text-sm text-white/75 sm:block">{c.subcategories.slice(0, 3).map((x) => x.name).join(" · ")}</p>
                <span className="mt-2 hidden items-center gap-1 text-sm font-semibold text-beige transition group-hover:gap-2 sm:flex">
                  Browse <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="container-x py-14 sm:py-20">
          <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Handpicked</p>
              <h2 className="h-section mt-1">Featured properties</h2>
            </div>
            <Link href="/properties?sort=featured" className="btn btn-outline">Browse all <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {featured.map((p) => (
              <div key={p.id} className="reveal">
                <PropertyCard p={p} />
              </div>
            ))}
          </div>
        </section>
      )}

      {typeGroups.length > 0 && (
        <div className="relative overflow-hidden bg-ivory">
          <div className="blob -top-32 -right-32 size-96 bg-beige/40" aria-hidden />
          <div className="blob -bottom-40 -left-32 size-96 bg-sage" aria-hidden />
          <div className="relative">
            <Carousel eyebrow="Browse by type" title="Find your kind of property" groups={typeGroups} />
          </div>
        </div>
      )}

      {/* Parallax band: find property near you */}
      <section className="parallax-host relative isolate overflow-hidden bg-forest">
        {bandImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgSrc(bandImage, 1600)} alt="" loading="lazy" className="parallax absolute -inset-y-[12%] inset-x-0 -z-10 h-[124%] w-full object-cover" />
        )}
        <div className="absolute inset-0 -z-10 bg-forest/80 mix-blend-multiply" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal/80 to-charcoal/20" />
        <div className="container-x grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr]">
          <div className="reveal">
            <p className="eyebrow">Find property near you</p>
            <h2 className="mt-2 font-serif text-3xl text-white sm:text-5xl">Homes and spaces, right around the corner</h2>
            <p className="mt-4 max-w-xl text-white/75">Share your location once and we&apos;ll show the closest areas with listings — no sign-up needed.</p>
            <div className="mt-7">
              <NearMe locations={nav.locations} />
            </div>
          </div>
          <dl className="reveal grid grid-cols-3 gap-3 sm:gap-4">
            {[
              [total, "Live listings"],
              [nav.locations.length, "Locations"],
              [nav.categories.reduce((n, c) => n + c.subcategories.length, 0), "Property types"],
            ].map(([n, label]) => (
              <div key={label} className="glass rounded-2xl px-3 py-5 text-center sm:px-4 sm:py-7">
                <dt className="sr-only">{label}</dt>
                <dd className="font-serif text-3xl text-white sm:text-5xl">{n}</dd>
                <dd className="mt-1 text-[11px] font-medium tracking-wide text-white/70 uppercase sm:text-xs">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {locGroups.length > 0 && (
        <div className="relative overflow-hidden">
          <div className="blob top-10 -left-40 size-96 bg-sage/80" aria-hidden />
          <div className="relative">
            <Carousel eyebrow="Browse by location" title="Popular places to live & invest" groups={locGroups} interval={4300} />
          </div>
        </div>
      )}

      <section className="relative overflow-hidden bg-sage/40 py-16 sm:py-20">
        <div className="blob -top-20 right-1/4 size-80 bg-white/70" aria-hidden />
        <div className="container-x relative">
          <div className="reveal mx-auto max-w-2xl text-center">
            <p className="eyebrow">Why RASA ESTATE</p>
            <h2 className="h-section mt-1">The local way to find property</h2>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-5">
            {[
              [BadgeCheck, "Reviewed listings", "Every property is checked by our team before it goes live, so details are clear and complete."],
              [Layers, "Trusted local brokers", "Properties come from neighbourhood brokers and owners who know their area well."],
              [MapPinned, "Hyper-local knowledge", "Kolkata, New Town, Salt Lake, Barasat and North 24 Parganas — we know the roads and landmarks."],
              [Compass, "Easy search", "Filter by budget, size, bedrooms, amenities and location to reach a shortlist quickly."],
              [Handshake, "We connect you", "Call or WhatsApp us and we put you in touch with the right broker or owner."],
            ].map(([Icon, title, text], i) => {
              const I = Icon as typeof BadgeCheck;
              return (
                <div key={title as string} className={`reveal group rounded-2xl border border-white/80 bg-white/70 p-4 shadow-card backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lift sm:p-6 ${i === 4 ? "col-span-2 lg:col-span-1" : ""}`}>
                  <span className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-forest to-forest-dark text-beige shadow-lift transition group-hover:scale-110"><I className="size-5" /></span>
                  <h3 className="mt-4 text-sm font-semibold sm:text-base">{title as string}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">{text as string}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      <section className="container-x py-14 sm:py-20">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="h-section mt-1">From search to site visit in three steps</h2>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-6">
          {[
            ["Search", "Browse local listings by area, budget and property type, or find what's near you."],
            ["Enquire", "Call, WhatsApp or send an enquiry on any property. Our team gets back to you quickly."],
            ["Visit", "We connect you with the listing broker or owner and arrange a site visit that suits you."],
          ].map(([t, d], i) => (
            <li key={t} className="reveal card relative p-6 sm:p-8">
              <span className="font-serif text-5xl text-beige/70">0{i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-x py-14">
        <div className="reveal relative overflow-hidden rounded-3xl bg-forest px-6 py-12 sm:px-12 sm:py-16">
          <div className="blob -top-24 -right-16 size-72 bg-beige/30" aria-hidden />
          <div className="blob -bottom-32 left-1/4 size-72 bg-sage/20" aria-hidden />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="eyebrow">Brokers &amp; owners</p>
              <h2 className="mt-2 font-serif text-3xl text-white sm:text-4xl">Have a property to rent, lease or sell? List it with us.</h2>
              <p className="mt-3 text-white/75">Reach genuine local customers on a professional website. Our team prepares your listing and sends you the enquiries — and if you&apos;re a customer, just tell us what you need and we&apos;ll connect you with the right person.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-light px-6 py-3">List your property</Link>
              <a href={waLink(s.whatsapp, "Hi RASA ESTATE, I'd like to know more about listing / finding a property.")} target="_blank" rel="noopener noreferrer" className="glass btn px-6 py-3 text-white hover:bg-white/20">
                <BrandIcon name="whatsapp" /> WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
