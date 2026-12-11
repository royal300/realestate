import Link from "next/link";
import type { Metadata } from "next";
import { PropImg } from "@/components/PropImg";
import { db } from "@/lib/db";

export const metadata: Metadata = {
  title: "About Us",
  description: "RASA ESTATE helps people find homes, commercial spaces and land across Kolkata and North 24 Parganas.",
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
            <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">A clearer way to find property in Kolkata</h1>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/80">
              RASA ESTATE is a property marketplace for homes, commercial spaces and land across Kolkata, New Town, Salt Lake, Barasat and North 24 Parganas.
              Our team lists, reviews and manages every property on this website, so you can compare options with confidence and reach us directly.
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/properties" className="btn btn-primary px-6 py-3">Browse {total} properties</Link>
              <Link href="/contact" className="btn btn-outline px-6 py-3">Contact us</Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <PropImg file={banner?.image} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="absolute inset-0 h-full w-full" />
          </div>
        </div>
      </section>
      <section className="container-x grid gap-6 py-16 md:grid-cols-3">
        {[
          ["What we do", "We bring together apartments, independent houses, villas, shops, offices, warehouses and land — for sale, rent and lease — in one easy-to-search place."],
          ["How we work", "Listing details are prepared by our team and reviewed before publication. We encourage every buyer and tenant to complete their own legal and document checks before any transaction."],
          ["Talk to a person", "Every listing comes with a direct line to our property team by phone, WhatsApp or enquiry form. We help with shortlisting and site visits."],
        ].map(([t, d]) => (
          <div key={t} className="card p-7">
            <h2 className="font-serif text-2xl">{t}</h2>
            <p className="mt-3 leading-relaxed text-muted">{d}</p>
          </div>
        ))}
      </section>
    </>
  );
}
