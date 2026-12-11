import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { PURPOSE_FROM_SLUG } from "./format";

export const SETTING_DEFAULTS = {
  site_name: "RASA ESTATE",
  tagline: "Your local property marketplace — trusted local brokers and owners, one place to find homes, shops, offices and land.",
  phone: "8617201731",
  whatsapp: "918617201731",
  email: "",
  address: "",
  office_hours: "Mon – Sat, 10:00 am – 7:00 pm",
  facebook: "https://www.facebook.com/profile.php?id=61597553606631",
  instagram: "https://www.instagram.com/rasa.real.estates/",
  youtube: "",
  linkedin: "",
  seo_title: "RASA ESTATE — Local Property Marketplace: Buy, Rent & Lease in Kolkata",
  seo_description:
    "Find apartments, houses, shops, offices and land from trusted local brokers and owners in Kolkata, New Town, Salt Lake, Barasat and North 24 Parganas. Call or WhatsApp to connect directly.",
};
export type Settings = typeof SETTING_DEFAULTS;

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await db.setting.findMany();
  const s = { ...SETTING_DEFAULTS };
  for (const r of rows) if (r.key in s) s[r.key as keyof Settings] = r.value;
  return s;
});

export const cardSelect = {
  id: true,
  title: true,
  slug: true,
  purpose: true,
  featured: true,
  isSample: true,
  price: true,
  priceType: true,
  area: true,
  areaUnit: true,
  bedrooms: true,
  bathrooms: true,
  location: { select: { name: true, city: true } },
  subcategory: { select: { name: true, hasRooms: true } },
  images: { select: { file: true }, orderBy: { sort: "asc" }, take: 1 },
} satisfies Prisma.PropertySelect;
export type CardProperty = Prisma.PropertyGetPayload<{ select: typeof cardSelect }>;

const PUBLISHED = { status: "PUBLISHED" } as const;

export const getNav = cache(async () => {
  const [categories, locations, amenities] = await Promise.all([
    db.category.findMany({ orderBy: { sort: "asc" }, include: { subcategories: { orderBy: { sort: "asc" } } } }),
    db.location.findMany({ orderBy: [{ sort: "asc" }, { name: "asc" }] }),
    db.amenity.findMany({ orderBy: { name: "asc" } }),
  ]);
  return { categories, locations, amenities };
});

export type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
const num = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

export const PAGE_SIZE = 12;
export const SORTS = {
  latest: { label: "Latest listings", orderBy: [{ publishedAt: "desc" }, { id: "desc" }] },
  featured: { label: "Featured first", orderBy: [{ featured: "desc" }, { publishedAt: "desc" }] },
  price_asc: { label: "Price: Low to High", orderBy: [{ price: "asc" }, { id: "desc" }] },
  price_desc: { label: "Price: High to Low", orderBy: [{ price: "desc" }, { id: "desc" }] },
  area_asc: { label: "Area: Low to High", orderBy: [{ areaSqft: "asc" }, { id: "desc" }] },
} satisfies Record<string, { label: string; orderBy: Prisma.PropertyOrderByWithRelationInput[] }>;

/** Turns URL search params (plus a page preset like /commercial) into a Prisma query. */
export async function searchProperties(sp: SearchParams) {
  const purpose = PURPOSE_FROM_SLUG[one(sp.purpose) ?? ""];
  const where: Prisma.PropertyWhereInput = { ...PUBLISHED };
  if (purpose) where.purpose = purpose;

  const sub: Prisma.SubcategoryWhereInput = {};
  if (one(sp.category)) sub.category = { slug: one(sp.category) };
  if (one(sp.type)) sub.slug = one(sp.type);
  if (Object.keys(sub).length) where.subcategory = sub;
  if (one(sp.location)) where.location = { slug: one(sp.location) };

  const minPrice = num(sp.minPrice), maxPrice = num(sp.maxPrice);
  if (minPrice || maxPrice) where.price = { gte: minPrice, lte: maxPrice };
  const minArea = num(sp.minArea), maxArea = num(sp.maxArea);
  if (minArea || maxArea) where.areaSqft = { gte: minArea, lte: maxArea };
  if (num(sp.beds)) where.bedrooms = { gte: num(sp.beds) };
  if (num(sp.baths)) where.bathrooms = { gte: num(sp.baths) };

  const furnishing = one(sp.furnishing);
  if (furnishing && ["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"].includes(furnishing))
    where.furnishing = furnishing as Prisma.PropertyWhereInput["furnishing"];
  const availability = one(sp.availability);
  if (availability && ["READY_TO_MOVE", "UNDER_CONSTRUCTION", "AVAILABLE_FROM", "SOLD_OUT"].includes(availability))
    where.availability = availability as Prisma.PropertyWhereInput["availability"];

  const amenityIds = [sp.am].flat().map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 20);
  if (amenityIds.length) where.AND = amenityIds.map((amenityId) => ({ amenities: { some: { amenityId } } }));

  const requested = one(sp.sort) ?? "";
  const sortKey: keyof typeof SORTS = Object.hasOwn(SORTS, requested) ? (requested as keyof typeof SORTS) : "latest";
  const page = Math.max(1, Math.floor(num(sp.page) ?? 1));

  const [items, total] = await Promise.all([
    db.property.findMany({
      where,
      select: cardSelect,
      orderBy: SORTS[sortKey].orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.property.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), sort: sortKey };
}

export const getProperty = cache((where: Prisma.PropertyWhereUniqueInput) =>
  db.property.findUnique({
    where,
    include: {
      subcategory: { include: { category: true } },
      location: true,
      images: { orderBy: { sort: "asc" } },
      amenities: { include: { amenity: true } },
    },
  }),
);
export type FullProperty = NonNullable<Awaited<ReturnType<typeof getProperty>>>;

/** Same category, then nudged towards same location / purpose / similar price. */
export async function getRelated(p: FullProperty) {
  const price = p.price ? Number(p.price) : null;
  const candidates = await db.property.findMany({
    where: { ...PUBLISHED, id: { not: p.id }, subcategory: { categoryId: p.subcategory.categoryId } },
    select: { ...cardSelect, locationId: true, purpose: true },
    orderBy: { publishedAt: "desc" },
    take: 40,
  });
  const score = (c: (typeof candidates)[number]) =>
    (c.locationId === p.locationId ? 3 : 0) +
    (c.purpose === p.purpose ? 2 : 0) +
    (price && c.price && Math.abs(Number(c.price) - price) / price < 0.35 ? 1 : 0);
  return candidates.sort((a, b) => score(b) - score(a)).slice(0, 8);
}
