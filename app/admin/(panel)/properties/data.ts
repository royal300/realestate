import { db } from "@/lib/db";
import type { FormProperty } from "./PropertyForm";

export async function formOptions() {
  const [categories, locations, amenities] = await Promise.all([
    db.category.findMany({ orderBy: { sort: "asc" }, select: { id: true, name: true, subcategories: { orderBy: { sort: "asc" }, select: { id: true, name: true, hasRooms: true, hasBuilding: true } } } }),
    db.location.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, city: true, district: true, state: true } }),
    db.amenity.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return { categories, locations, amenities };
}

/** Loads a property as plain JSON for the client form (Decimals → strings). */
export async function formProperty(id: number): Promise<FormProperty | null> {
  const p = await db.property.findUnique({ where: { id }, include: { images: { orderBy: { sort: "asc" } }, amenities: true } });
  if (!p) return null;
  const { areaSqft, ...rest } = p; // eslint-disable-line @typescript-eslint/no-unused-vars -- Decimal can't cross to the client
  return {
    ...rest,
    price: p.price?.toString() ?? null,
    area: p.area.toString(),
    videoUrls: (p.videoUrls as string[] | null) ?? [],
    landmarks: (p.landmarks as FormProperty["landmarks"] | null) ?? [],
    images: p.images.map((i) => ({ id: i.id, file: i.file })),
    amenityIds: p.amenities.map((a) => a.amenityId),
  };
}
