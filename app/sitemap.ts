import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.SITE_URL || "http://localhost:3000";
  const [props, cats, locs] = await Promise.all([
    db.property.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ select: { slug: true } }),
    db.location.findMany({ select: { slug: true } }),
  ]);
  const paths = [
    "", "/properties", "/properties/for-sale", "/properties/for-rent", "/properties/for-lease", "/about", "/contact", "/privacy-policy", "/terms",
    ...cats.map((c) => `/${c.slug}`),
    ...locs.map((l) => `/location/${l.slug}`),
  ];
  return [
    ...paths.map((p) => ({ url: `${site}${p}` })),
    ...props.map((p) => ({ url: `${site}/property/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
