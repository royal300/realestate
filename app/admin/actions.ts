"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { hashPassword, login, logout, requireAdmin } from "@/lib/auth";
import { AREA_TO_SQFT, slugify } from "@/lib/format";
import { copyImage, deleteImage, deletePdf, saveImage, savePdf } from "@/lib/uploads";
import { SETTING_DEFAULTS } from "@/lib/queries";

// ---------- helpers ----------
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const intOrNull = (fd: FormData, k: string) => (str(fd, k) === "" ? null : Math.trunc(Number(str(fd, k))));
const back = (path: string, kind: "error" | "ok", msg: string): never =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);

async function audit(userId: number, action: string, entity: string, entityId?: number, detail?: string) {
  await db.auditLog.create({ data: { userId, action, entity, entityId, detail: detail?.slice(0, 300) } });
}
const refresh = () => revalidatePath("/", "layout");

async function uniqueSlug(base: string, model: "property" | "category" | "subcategory" | "location", exceptId?: number) {
  let slug = base || "item";
  for (let n = 2; ; n++) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const hit = await (db[model] as any).findFirst({ where: { slug, NOT: exceptId ? { id: exceptId } : undefined }, select: { id: true } });
    if (!hit) return slug;
    slug = `${base}-${n}`;
  }
}

// ---------- auth ----------
export async function loginAction(_: { error?: string }, fd: FormData) {
  const error = await login(str(fd, "username"), String(fd.get("password") ?? ""));
  if (error) return { error };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function changePassword(fd: FormData) {
  const user = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (!(await bcrypt.compare(current, user.passwordHash))) back("/admin/settings", "error", "Current password is incorrect");
  if (next.length < 8) back("/admin/settings", "error", "New password must be at least 8 characters");
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  await audit(user.id, "password_change", "user", user.id);
  back("/admin/settings", "ok", "Password updated");
}

// ---------- properties ----------
const propertySchema = z.object({
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(200),
  subcategoryId: z.coerce.number().int().positive("Choose a property type"),
  purpose: z.enum(["SALE", "RENT", "LEASE"]),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(20000),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]),
  availability: z.enum(["READY_TO_MOVE", "UNDER_CONSTRUCTION", "AVAILABLE_FROM", "SOLD_OUT"]),
  priceType: z.enum(["TOTAL", "PER_MONTH", "PER_YEAR"]),
  areaUnit: z.enum(["SQFT", "SQM", "KATHA", "BIGHA", "DECIMAL", "ACRE"]),
  area: z.coerce.number().positive("Enter the area").max(1e9),
  price: z.number().nonnegative().max(1e12).nullable(),
  locationId: z.coerce.number().int().positive("Choose a location"),
  furnishing: z.enum(["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"]).nullable(),
  address: z.string().max(300),
  pincode: z.string().regex(/^(\d{6})?$/, "PIN code must be 6 digits"),
  mapUrl: z.string().max(1000),
  seoTitle: z.string().max(200),
  seoDescription: z.string().max(320),
});

export type FormState = { error?: string };

export async function saveProperty(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const id = intOrNull(fd, "id");
  const parsed = propertySchema.safeParse({
    ...Object.fromEntries(["title", "subcategoryId", "purpose", "description", "status", "availability", "priceType", "areaUnit", "area", "locationId", "address", "pincode", "mapUrl", "seoTitle", "seoDescription"].map((k) => [k, str(fd, k)])),
    price: str(fd, "price") === "" ? null : Number(str(fd, "price")),
    furnishing: str(fd, "furnishing") || null,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const sub = await db.subcategory.findUnique({ where: { id: d.subcategoryId } });
  if (!sub) return { error: "Choose a property type" };

  const videoUrls = str(fd, "videoUrls").split(/\s+/).filter((u) => /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(u)).slice(0, 10);
  let landmarks: { name: string; type: string; distance: string }[] = [];
  try {
    landmarks = (JSON.parse(str(fd, "landmarks") || "[]") as typeof landmarks)
      .filter((l) => l?.name?.trim())
      .slice(0, 30)
      .map((l) => ({ name: String(l.name).slice(0, 120), type: String(l.type ?? "").slice(0, 60), distance: String(l.distance ?? "").slice(0, 30) }));
  } catch {
    return { error: "Location advantages could not be read" };
  }

  // Amenities: selected ids + comma-separated custom names (created if new).
  const amenityIds = fd.getAll("amenities").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  for (const name of str(fd, "customAmenities").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 20)) {
    const a = await db.amenity.upsert({ where: { name: name.slice(0, 80) }, update: {}, create: { name: name.slice(0, 80) } });
    amenityIds.push(a.id);
  }

  // Media: imageOrder is e.g. ["e:12","n:0","e:9"] — existing ids and indexes into newImages.
  const order = (JSON.parse(str(fd, "imageOrder") || "[]") as string[]).slice(0, 40);
  const newFiles = fd.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);
  const savedNew: string[] = [];
  try {
    for (const f of newFiles) savedNew.push(await saveImage(Buffer.from(await f.arrayBuffer())));
  } catch (e) {
    await Promise.all(savedNew.map(deleteImage));
    return { error: (e as Error).message };
  }

  const existing = id ? await db.property.findUnique({ where: { id }, include: { images: true } }) : null;
  if (id && !existing) return { error: "Property not found" };

  let brochure = existing?.brochure ?? null;
  const pdf = fd.get("brochure");
  try {
    if (pdf instanceof File && pdf.size > 0) {
      const saved = await savePdf(Buffer.from(await pdf.arrayBuffer()));
      await deletePdf(brochure);
      brochure = saved;
    } else if (fd.get("removeBrochure")) {
      await deletePdf(brochure);
      brochure = null;
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const keepIds = new Set(order.filter((o) => o.startsWith("e:")).map((o) => Number(o.slice(2))));
  const removed = existing?.images.filter((i) => !keepIds.has(i.id)) ?? [];
  const imageRows = order
    .map((o, sort) => {
      if (o.startsWith("n:")) return savedNew[Number(o.slice(2))] ? { file: savedNew[Number(o.slice(2))], sort } : null;
      const img = existing?.images.find((i) => i.id === Number(o.slice(2)));
      return img ? { file: img.file, sort } : null;
    })
    .filter((x): x is { file: string; sort: number } => !!x);

  const slug = await uniqueSlug(slugify(str(fd, "slug") || d.title), "property", id ?? undefined);
  const rooms = sub.hasRooms, building = sub.hasBuilding;
  const data = {
    title: d.title, slug, description: d.description, purpose: d.purpose, status: d.status, availability: d.availability,
    featured: fd.get("featured") === "on",
    subcategoryId: d.subcategoryId, locationId: d.locationId,
    price: d.price, priceType: d.priceType, negotiable: fd.get("negotiable") === "on",
    area: d.area, areaUnit: d.areaUnit, areaSqft: Math.round(d.area * AREA_TO_SQFT[d.areaUnit] * 100) / 100,
    bedrooms: rooms ? intOrNull(fd, "bedrooms") : null,
    bathrooms: rooms ? intOrNull(fd, "bathrooms") : null,
    balconies: rooms ? intOrNull(fd, "balconies") : null,
    floorNo: building ? intOrNull(fd, "floorNo") : null,
    totalFloors: building ? intOrNull(fd, "totalFloors") : null,
    furnishing: building ? d.furnishing : null,
    ageYears: building ? intOrNull(fd, "ageYears") : null,
    address: d.address || null, showAddress: fd.get("showAddress") === "on", pincode: d.pincode || null,
    mapUrl: d.mapUrl || null,
    videoUrls, landmarks, brochure,
    seoTitle: d.seoTitle || null, seoDescription: d.seoDescription || null,
    publishedAt: d.status === "PUBLISHED" ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null),
  } satisfies Prisma.PropertyUncheckedUpdateInput;

  const saved = await db.$transaction(async (tx) => {
    const p = id
      ? await tx.property.update({ where: { id }, data })
      : await tx.property.create({ data: { ...data, ownerId: user.id } });
    await tx.propertyImage.deleteMany({ where: { propertyId: p.id } });
    if (imageRows.length) await tx.propertyImage.createMany({ data: imageRows.map((r) => ({ ...r, propertyId: p.id })) });
    await tx.propertyAmenity.deleteMany({ where: { propertyId: p.id } });
    if (amenityIds.length) await tx.propertyAmenity.createMany({ data: [...new Set(amenityIds)].map((amenityId) => ({ propertyId: p.id, amenityId })) });
    return p;
  });
  await Promise.all(removed.map((i) => deleteImage(i.file)));
  await audit(user.id, id ? "update" : "create", "property", saved.id, `${saved.title} [${saved.status}]`);
  refresh();
  back(`/admin/properties/${saved.id}`, "ok", id ? "Property saved" : "Property created");
  return {};
}

const idOf = (fd: FormData) => Number(fd.get("id"));

export async function setPropertyStatus(fd: FormData) {
  const user = await requireAdmin();
  const status = z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]).parse(fd.get("status"));
  const p = await db.property.findUniqueOrThrow({ where: { id: idOf(fd) } });
  await db.property.update({ where: { id: p.id }, data: { status, publishedAt: status === "PUBLISHED" ? (p.publishedAt ?? new Date()) : p.publishedAt } });
  await audit(user.id, `status:${status.toLowerCase()}`, "property", p.id, p.title);
  refresh();
  back(str(fd, "back") || "/admin/properties", "ok", `“${p.title}” is now ${status.toLowerCase()}`);
}

export async function toggleFeatured(fd: FormData) {
  const user = await requireAdmin();
  const p = await db.property.findUniqueOrThrow({ where: { id: idOf(fd) } });
  await db.property.update({ where: { id: p.id }, data: { featured: !p.featured } });
  await audit(user.id, p.featured ? "unfeature" : "feature", "property", p.id, p.title);
  refresh();
  back(str(fd, "back") || "/admin/properties", "ok", p.featured ? "Removed from featured" : "Marked as featured");
}

export async function duplicateProperty(fd: FormData) {
  const user = await requireAdmin();
  const p = await db.property.findUniqueOrThrow({ where: { id: idOf(fd) }, include: { images: true, amenities: true } });
  const files = await Promise.all(p.images.map((i) => copyImage(i.file).catch(() => null)));
  const { id, images, amenities, createdAt, updatedAt, ...rest } = p; // eslint-disable-line @typescript-eslint/no-unused-vars
  const copy = await db.property.create({
    data: {
      ...rest,
      videoUrls: rest.videoUrls ?? undefined,
      landmarks: rest.landmarks ?? undefined,
      brochure: null,
      title: `${p.title} (copy)`,
      slug: await uniqueSlug(`${p.slug}-copy`, "property"),
      status: "DRAFT",
      featured: false,
      isSample: false,
      publishedAt: null,
      ownerId: user.id,
      images: { create: files.flatMap((file, sort) => (file ? [{ file, sort }] : [])) },
      amenities: { create: amenities.map((a) => ({ amenityId: a.amenityId })) },
    },
  });
  await audit(user.id, "duplicate", "property", copy.id, `from ${id}`);
  back(`/admin/properties/${copy.id}`, "ok", "Duplicated as a draft — review and publish when ready");
}

async function removeProperties(where: Prisma.PropertyWhereInput) {
  const list = await db.property.findMany({ where, include: { images: true } });
  await db.property.deleteMany({ where: { id: { in: list.map((p) => p.id) } } });
  await Promise.all(list.flatMap((p) => [...p.images.map((i) => deleteImage(i.file)), deletePdf(p.brochure)]));
  return list;
}

export async function deleteProperty(fd: FormData) {
  const user = await requireAdmin();
  const [p] = await removeProperties({ id: idOf(fd) });
  if (p) await audit(user.id, "delete", "property", p.id, p.title);
  refresh();
  back("/admin/properties", "ok", "Property deleted permanently");
}

export async function deleteSampleData() {
  const user = await requireAdmin();
  const list = await removeProperties({ isSample: true });
  await audit(user.id, "delete_samples", "property", undefined, `${list.length} sample listings`);
  refresh();
  back("/admin", "ok", `${list.length} sample listings removed`);
}

// ---------- enquiries ----------
export async function setEnquiryStatus(fd: FormData) {
  const user = await requireAdmin();
  const status = z.enum(["NEW", "CONTACTED", "FOLLOW_UP", "CLOSED"]).parse(fd.get("status"));
  await db.enquiry.update({ where: { id: idOf(fd) }, data: { status } });
  await audit(user.id, `enquiry:${status.toLowerCase()}`, "enquiry", idOf(fd));
  revalidatePath("/admin/enquiries");
}

export async function deleteEnquiry(fd: FormData) {
  const user = await requireAdmin();
  await db.enquiry.delete({ where: { id: idOf(fd) } });
  await audit(user.id, "delete", "enquiry", idOf(fd));
  back("/admin/enquiries", "ok", "Enquiry deleted");
}

// ---------- catalog: categories, subcategories, locations, amenities ----------
const name = z.string().trim().min(2, "Name is too short").max(100);

export async function saveCategory(fd: FormData) {
  const user = await requireAdmin();
  const id = intOrNull(fd, "id");
  const n = name.safeParse(str(fd, "name"));
  if (!n.success) back("/admin/categories", "error", n.error!.issues[0].message);
  const data = { name: n.data!, sort: intOrNull(fd, "sort") ?? 0 };
  // Category slugs are top-level URLs (/residential), so they are fixed once created.
  const c = id ? await db.category.update({ where: { id }, data }) : await db.category.create({ data: { ...data, slug: await uniqueSlug(slugify(n.data!), "category") } });
  await audit(user.id, id ? "update" : "create", "category", c.id, c.name);
  refresh();
  back("/admin/categories", "ok", "Category saved");
}

export async function saveSubcategory(fd: FormData) {
  const user = await requireAdmin();
  const id = intOrNull(fd, "id");
  const n = name.safeParse(str(fd, "name"));
  if (!n.success) back("/admin/categories", "error", n.error!.issues[0].message);
  const data = {
    name: n.data!,
    categoryId: Number(fd.get("categoryId")),
    hasRooms: fd.get("hasRooms") === "on",
    hasBuilding: fd.get("hasBuilding") === "on",
    showOnHome: fd.get("showOnHome") === "on",
    sort: intOrNull(fd, "sort") ?? 0,
  };
  const s = id
    ? await db.subcategory.update({ where: { id }, data })
    : await db.subcategory.create({ data: { ...data, slug: await uniqueSlug(slugify(n.data!), "subcategory") } });
  await audit(user.id, id ? "update" : "create", "subcategory", s.id, s.name);
  refresh();
  back("/admin/categories", "ok", "Property type saved");
}

export async function saveLocation(fd: FormData) {
  const user = await requireAdmin();
  const id = intOrNull(fd, "id");
  const pin = z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)], { error: "Map pin must look like 22.7226, 88.4807" }).nullable();
  const parsed = z.object({ name, city: name, district: name, state: name, pin }).safeParse({
    name: str(fd, "name"), city: str(fd, "city"), district: str(fd, "district"), state: str(fd, "state") || "West Bengal",
    pin: str(fd, "pin") ? str(fd, "pin").split(",").map(Number) : null,
  });
  if (!parsed.success) back("/admin/locations", "error", parsed.error!.issues[0].message);
  const { pin: ll, ...fields } = parsed.data!;
  const data = { ...fields, lat: ll?.[0] ?? null, lng: ll?.[1] ?? null, showOnHome: fd.get("showOnHome") === "on", sort: intOrNull(fd, "sort") ?? 0 };
  const l = id
    ? await db.location.update({ where: { id }, data })
    : await db.location.create({ data: { ...data, slug: await uniqueSlug(slugify(parsed.data!.name), "location") } });
  await audit(user.id, id ? "update" : "create", "location", l.id, l.name);
  refresh();
  back("/admin/locations", "ok", "Location saved");
}

export async function saveAmenity(fd: FormData) {
  const user = await requireAdmin();
  const id = intOrNull(fd, "id");
  const n = name.safeParse(str(fd, "name"));
  if (!n.success) back("/admin/amenities", "error", n.error!.issues[0].message);
  const data = { name: n.data!, icon: str(fd, "icon").replace(/[^A-Za-z0-9]/g, "").slice(0, 40) || "Check" };
  try {
    const a = id ? await db.amenity.update({ where: { id }, data }) : await db.amenity.create({ data });
    await audit(user.id, id ? "update" : "create", "amenity", a.id, a.name);
  } catch {
    back("/admin/amenities", "error", "An amenity with this name already exists");
  }
  refresh();
  back("/admin/amenities", "ok", "Amenity saved");
}

/** Deletes a catalog row; categories, types and locations still in use are protected by FK RESTRICT. */
export async function deleteCatalog(fd: FormData) {
  const user = await requireAdmin();
  const entity = z.enum(["category", "subcategory", "location", "amenity", "banner"]).parse(fd.get("entity"));
  const path = { category: "/admin/categories", subcategory: "/admin/categories", location: "/admin/locations", amenity: "/admin/amenities", banner: "/admin/banners" }[entity];
  const id = idOf(fd);
  try {
    if (entity === "banner") {
      const b = await db.banner.delete({ where: { id } });
      await deleteImage(b.image);
    } else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (db[entity] as any).delete({ where: { id } });
    }
  } catch {
    back(path, "error", "This item is in use by properties (or has property types) and can't be deleted");
  }
  await audit(user.id, "delete", entity, id);
  refresh();
  back(path, "ok", "Deleted");
}

// ---------- banners ----------
export async function saveBanner(fd: FormData) {
  const user = await requireAdmin();
  const id = intOrNull(fd, "id");
  const title = name.safeParse(str(fd, "title"));
  if (!title.success) back("/admin/banners", "error", "Heading is required");
  const ctaUrl = str(fd, "ctaUrl");
  if (ctaUrl && !ctaUrl.startsWith("/") && !ctaUrl.startsWith("https://")) back("/admin/banners", "error", "Button link must start with / or https://");
  let image: string | undefined;
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    try {
      image = await saveImage(Buffer.from(await file.arrayBuffer()));
    } catch (e) {
      back("/admin/banners", "error", (e as Error).message);
    }
  }
  if (!id && !image) back("/admin/banners", "error", "Please choose a banner image");
  const data = { title: title.data!, subtitle: str(fd, "subtitle") || null, ctaLabel: str(fd, "ctaLabel") || null, ctaUrl: ctaUrl || null, sort: intOrNull(fd, "sort") ?? 0, active: fd.get("active") === "on" };
  if (id) {
    const old = await db.banner.findUniqueOrThrow({ where: { id } });
    await db.banner.update({ where: { id }, data: { ...data, ...(image && { image }) } });
    if (image) await deleteImage(old.image);
  } else {
    await db.banner.create({ data: { ...data, image: image! } });
  }
  await audit(user.id, id ? "update" : "create", "banner", id ?? undefined, data.title);
  refresh();
  back("/admin/banners", "ok", "Banner saved");
}

// ---------- settings ----------
export async function saveSettings(fd: FormData) {
  const user = await requireAdmin();
  const keys = Object.keys(SETTING_DEFAULTS);
  await db.$transaction(
    keys.map((key) => {
      const value = str(fd, key).slice(0, 1000);
      return db.setting.upsert({ where: { key }, update: { value }, create: { key, value } });
    }),
  );
  await audit(user.id, "update", "settings");
  refresh();
  back("/admin/settings", "ok", "Settings saved");
}
