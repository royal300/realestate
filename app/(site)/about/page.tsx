import Link from "next/link";
import type { Metadata } from "next";
import { PropImg } from "@/components/PropImg";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "About Us",
  description: "RASA ESTATE is a local property marketplace that connects customers with trusted local brokers and owners across Kolkata and North 24 Parganas.",
  alternates: { canonical: "/about" },
};

export default async function About() {
  const [banner, total] = await Promise.all([
    db.banner.findFirst({ where: { active: true }, orderBy: { sort: "asc" } }),
    db.property.count({ where: { status: "PUBLISHED" } }),
  ]);
  return (
    <>
      <section className="bg-ivory">
        <div className="container-x grid items-center gap-10 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="eyebrow">About us</p>
            <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">Local property, made easy to find</h1>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/80">
              RASA ESTATE is a local property marketplace. We bring the properties of trusted neighbourhood brokers and owners together in one place,
              so you can search by area, budget and type — and then speak to a real person who knows the locality.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/properties" className="btn btn-primary px-6 py-3">Browse {total} properties</Link>
              <Link href="/contact" className="btn btn-outline px-6 py-3">Contact us</Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <PropImg file={banner?.image} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full" />
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Why we exist</p>
          <h2 className="h-section mt-1">Good local property is hard to find</h2>
          <p className="mt-4 leading-relaxed text-muted">
            The best deals in a neighbourhood are usually known only to the local broker or owner. Customers end up calling many people, repeating
            themselves, and sorting through listings that are out of date. Brokers, on the other hand, have good properties but no easy way to reach people beyond their own circle.
            RASA ESTATE connects the two.
          </p>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            ["For customers", "Search apartments, houses, villas, shops, offices, warehouses and land for sale, rent or lease. Compare photos, prices, amenities and nearby landmarks, then call or WhatsApp us about any listing."],
            ["For local brokers & owners", "List your properties on a professional website and reach customers beyond your own contacts. Our team prepares the listing with clear photos and details, and sends you genuine enquiries."],
            ["How we help", "We act as the link between both sides — shortlisting options for you, answering questions, and arranging site visits with the listing broker or owner at a time that suits you."],
          ].map(([t, d]) => (
            <div key={t} className="card p-7">
              <h3 className="font-serif text-2xl">{t}</h3>
              <p className="mt-3 leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sage/40 py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="eyebrow">Our focus</p>
            <h2 className="h-section mt-1">Rooted in Kolkata and North 24 Parganas</h2>
            <p className="mt-4 leading-relaxed text-charcoal/80">
              We work in the areas we know — Kolkata, New Town, Rajarhat, Salt Lake, Barasat, Madhyamgram, Barrackpore, Howrah and nearby localities.
              Staying local lets us tell you about the roads, transport and landmarks that matter when you choose a place to live or run a business.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              ["Reviewed listings", "Every listing is checked by our team before it is published."],
              ["Direct contact", "Speak to our property team by phone, WhatsApp or enquiry form."],
              ["Honest information", "Clear prices, sizes and details — and a reminder to do your own document checks."],
              ["Free for customers", "Searching and enquiring on RASA ESTATE costs you nothing."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-card">
                <h3 className="font-semibold">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-x py-16 text-center">
        <h2 className="h-section">Have a property to list?</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">Local brokers and owners are welcome. Get in touch and we&apos;ll help you put your properties in front of genuine customers.</p>
        <Link href="/contact" className="btn btn-primary mt-6 px-7 py-3">List your property with us</Link>
      </section>
    </>
  );
}
