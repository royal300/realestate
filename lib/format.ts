// Pure helpers shared by server and client code (no imports from Prisma runtime).

export const AREA_TO_SQFT = { SQFT: 1, SQM: 10.7639, KATHA: 720, BIGHA: 14400, DECIMAL: 435.6, ACRE: 43560 } as const;
export type AreaUnit = keyof typeof AREA_TO_SQFT;

export const LABELS = {
  purpose: { SALE: "Sale", RENT: "Rent", LEASE: "Lease" },
  purposeSlug: { SALE: "for-sale", RENT: "for-rent", LEASE: "for-lease" },
  status: { DRAFT: "Draft", PUBLISHED: "Published", UNPUBLISHED: "Unpublished", ARCHIVED: "Archived" },
  availability: {
    READY_TO_MOVE: "Ready to move",
    UNDER_CONSTRUCTION: "Under construction",
    AVAILABLE_FROM: "Available soon",
    SOLD_OUT: "Sold / Let out",
  },
  furnishing: { UNFURNISHED: "Unfurnished", SEMI_FURNISHED: "Semi-furnished", FURNISHED: "Furnished" },
  priceType: { TOTAL: "Total price", PER_MONTH: "Per month", PER_YEAR: "Per year" },
  areaUnit: { SQFT: "sq.ft", SQM: "sq.m", KATHA: "Katha", BIGHA: "Bigha", DECIMAL: "Decimal", ACRE: "Acre" },
  enquiryStatus: { NEW: "New", CONTACTED: "Contacted", FOLLOW_UP: "Follow-up", CLOSED: "Closed" },
} as const;

export const PURPOSE_FROM_SLUG: Record<string, "SALE" | "RENT" | "LEASE"> = {
  "for-sale": "SALE",
  "for-rent": "RENT",
  "for-lease": "LEASE",
  buy: "SALE",
  rent: "RENT",
  lease: "LEASE",
};

/** ₹ 45 Lakh, ₹ 1.25 Cr, ₹ 18,000 */
export function formatPrice(value: number | string | null | undefined, priceType = "TOTAL") {
  if (value === null || value === undefined || value === "") return "Price on request";
  const n = Number(value);
  let s: string;
  if (n >= 1e7) s = `₹ ${trim(n / 1e7)} Cr`;
  else if (n >= 1e5) s = `₹ ${trim(n / 1e5)} Lakh`;
  else s = `₹ ${n.toLocaleString("en-IN")}`;
  return priceType === "PER_MONTH" ? `${s}/month` : priceType === "PER_YEAR" ? `${s}/year` : s;
}
const trim = (x: number) => String(Number(x.toFixed(2)));

export function formatArea(area: number | string, unit: string) {
  return `${Number(area).toLocaleString("en-IN")} ${LABELS.areaUnit[unit as AreaUnit] ?? unit}`;
}

/** "New Town, Kolkata" — but just "Barasat" when locality and city are the same. */
export const placeName = (l: { name: string; city: string }) => (l.name === l.city ? l.name : `${l.name}, ${l.city}`);

export const propertyCode =(id: number) => `RE${1000 + id}`;

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

export function imgSrc(file: string, w: 480 | 960 | 1600 = 960) {
  return `/uploads/p/${file}-${w}.webp`;
}
export function imgSrcSet(file: string) {
  return `${imgSrc(file, 480)} 480w, ${imgSrc(file, 960)} 960w, ${imgSrc(file, 1600)} 1600w`;
}

/** Returns the 11-char YouTube id from any common YouTube URL, else null. */
export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/**
 * Admin pastes any Google Maps link, embed URL or full <iframe> snippet.
 * Returns an embeddable Google URL (never a non-Google host), falling back to an area search.
 */
export function mapEmbedSrc(mapUrl: string | null | undefined, fallbackQuery: string) {
  const raw = mapUrl?.match(/src="([^"]+)"/)?.[1] ?? mapUrl?.trim() ?? "";
  try {
    const u = new URL(raw);
    const google = /(^|\.)google\.[a-z.]+$/.test(u.hostname);
    if (google && (u.pathname.startsWith("/maps/embed") || u.searchParams.get("output") === "embed")) return u.toString();
    const at = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ?? raw.match(/[?&]q=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
    if (at) return `https://maps.google.com/maps?q=${at[1]},${at[2]}&z=15&output=embed`;
  } catch {}
  return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackQuery)}&z=13&output=embed`;
}

export function telLink(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
export function waLink(whatsapp: string, text?: string) {
  const num = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${num.length === 10 ? "91" + num : num}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Great-circle distance in km between two [lat, lng] points (haversine). */
export function distanceKm(a: [number, number], b: [number, number]) {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
