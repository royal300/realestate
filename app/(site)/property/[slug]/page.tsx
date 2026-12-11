import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyView } from "@/components/PropertyView";
import { imgSrc, LABELS, propertyCode } from "@/lib/format";
import { getProperty, getRelated, getSettings } from "@/lib/queries";

export const revalidate = 300;
export const generateStaticParams = () => []; // render on first visit, then cache (ISR)

async function load(slug: string) {
  const p = await getProperty({ slug });
  return p?.status === "PUBLISHED" ? p : null;
}

export async function generateMetadata(props: PageProps<"/property/[slug]">): Promise<Metadata> {
  const p = await load((await props.params).slug);
  if (!p) return {};
  const title = p.seoTitle || `${p.title} — For ${LABELS.purpose[p.purpose]} in ${p.location.name}`;
  const description = p.seoDescription || p.description.slice(0, 160);
  const image = p.images[0] ? imgSrc(p.images[0].file, 1600) : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/property/${p.slug}` },
    openGraph: { title, description, type: "website", images: image ? [image] : [] },
  };
}

export default async function Page(props: PageProps<"/property/[slug]">) {
  const p = await load((await props.params).slug);
  if (!p) notFound();
  const [s, related] = await Promise.all([getSettings(), getRelated(p)]);
  const site = process.env.SITE_URL || "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    url: `${site}/property/${p.slug}`,
    identifier: propertyCode(p.id),
    description: p.description.slice(0, 500),
    image: p.images.slice(0, 5).map((i) => `${site}${imgSrc(i.file, 1600)}`),
    datePosted: p.publishedAt?.toISOString(),
    ...(p.price && { offers: { "@type": "Offer", price: Number(p.price), priceCurrency: "INR", businessFunction: p.purpose === "SALE" ? "http://purl.org/goodrelations/v1#Sell" : "http://purl.org/goodrelations/v1#LeaseOut" } }),
    contentLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: p.location.name, addressRegion: p.location.state, addressCountry: "IN" } },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PropertyView p={p} s={s} related={related} siteUrl={site} />
    </>
  );
}
