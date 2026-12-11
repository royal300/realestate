/**
 * Seeds reference data, the admin user and clearly-marked SAMPLE listings.
 * Run: node prisma/seed.ts   (needs DATABASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD in env)
 * Safe to re-run: skips anything that already exists.
 */
import prismaPkg from "@prisma/client"; // CJS package: default import works under Node type-stripping
const { PrismaClient } = prismaPkg;
import bcrypt from "bcryptjs";
import { saveImage } from "../lib/uploads.ts";
import { AREA_TO_SQFT, slugify } from "../lib/format.ts";

const db = new PrismaClient();

// ---- reference data ----
const CATEGORIES = [
  { name: "Residential", slug: "residential", subs: [
    ["Apartments / Flats", "apartments", true, true, true], ["Independent Houses", "independent-houses", true, true, true],
    ["Villas", "villas", true, true, true], ["Duplex Houses", "duplex-houses", true, true, false], ["Residential Plots", "residential-plots", false, false, false],
  ] },
  { name: "Commercial", slug: "commercial", subs: [
    ["Shops", "shops", false, true, true], ["Offices", "offices", false, true, true], ["Showrooms", "showrooms", false, true, false],
    ["Commercial Buildings", "commercial-buildings", false, true, true], ["Warehouses", "warehouses", false, true, false], ["Commercial Plots", "commercial-plots", false, false, false],
  ] },
  { name: "Land", slug: "land", subs: [
    ["Residential Land", "residential-land", false, false, true], ["Agricultural Land", "agricultural-land", false, false, true],
    ["Commercial Land", "commercial-land", false, false, false], ["Industrial Land", "industrial-land", false, false, false],
  ] },
] as const;

const LOCATIONS = [
  ["Barasat", "Barasat", "North 24 Parganas", true, 22.7226, 88.4807], ["Madhyamgram", "Madhyamgram", "North 24 Parganas", true, 22.6969, 88.4524],
  ["New Town", "Kolkata", "North 24 Parganas", true, 22.5806, 88.461], ["Rajarhat", "Kolkata", "North 24 Parganas", true, 22.6197, 88.4339],
  ["Salt Lake", "Bidhannagar", "North 24 Parganas", true, 22.5867, 88.4171], ["Kolkata", "Kolkata", "Kolkata", true, 22.5726, 88.3639],
  ["Barrackpore", "Barrackpore", "North 24 Parganas", true, 22.7644, 88.3776], ["Howrah", "Howrah", "Howrah", true, 22.5958, 88.2636],
  ["Habra", "Habra", "North 24 Parganas", false, 22.8333, 88.6333],
] as const;

const AMENITIES = [
  ["Parking", "Car"], ["Lift", "ArrowUpDown"], ["24x7 Security", "ShieldCheck"], ["CCTV", "Cctv"], ["Swimming Pool", "WavesLadder"],
  ["Gym", "Dumbbell"], ["Power Backup", "BatteryCharging"], ["Garden", "Trees"], ["Balcony", "Sun"], ["Clubhouse", "Building"],
  ["Water Supply", "Droplets"], ["Road Access", "Route"], ["Boundary Wall", "Fence"], ["Wi-Fi Ready", "Wifi"], ["Fire Safety", "Flame"],
  ["Air Conditioning", "AirVent"], ["Children's Play Area", "Baby"], ["Visitor Parking", "CarFront"],
] as const;

const LANDMARKS: Record<string, [string, string, string][]> = {
  barasat: [["Barasat Railway Station", "Railway", "1.5 km"], ["Jessore Road (NH-12)", "Main road", "600 m"], ["District Hospital", "Hospital", "2 km"], ["Barasat bus stand", "Bus stop", "1 km"]],
  madhyamgram: [["Madhyamgram Railway Station", "Railway", "900 m"], ["Jessore Road", "Main road", "700 m"], ["Local schools", "School", "1 km"]],
  "new-town": [["Eco Park", "Park", "2 km"], ["City Centre 2", "Shopping", "2.5 km"], ["New Town Bus Stand", "Bus stop", "1.2 km"], ["Tata Medical Center", "Hospital", "3 km"]],
  rajarhat: [["Axis Mall", "Shopping", "1.8 km"], ["Biswa Bangla Sarani", "Main road", "800 m"], ["Netaji Subhash Chandra Bose Airport", "Airport", "8 km"]],
  "salt-lake": [["Sector V IT Hub", "Business district", "2 km"], ["City Centre Salt Lake", "Shopping", "1.5 km"], ["Karunamoyee Bus Terminus", "Bus stop", "1 km"]],
  kolkata: [["Park Street Metro", "Metro", "1 km"], ["AJC Bose Road", "Main road", "500 m"], ["Leading hospitals", "Hospital", "2 km"]],
  barrackpore: [["Barrackpore Railway Station", "Railway", "1.2 km"], ["BT Road", "Main road", "900 m"], ["Barrackpore riverside", "Leisure", "2 km"]],
  howrah: [["Howrah Station", "Railway", "3 km"], ["NH-16 / Kona Expressway", "Highway", "2 km"], ["Howrah Maidan Metro", "Metro", "2.5 km"]],
  habra: [["Habra Railway Station", "Railway", "3 km"], ["Jessore Road", "Main road", "2 km"]],
};

// Unsplash photos (free licence) — downloaded once, then resized like any admin upload.
const U = (id: string) => `https://images.unsplash.com/photo-${id}?w=1800&q=80&auto=format&fit=crop`;
const PH = {
  villaPool: "1600596542815-ffad4c1539a9", modernDusk: "1600585154340-be6161a56a0c", villaPalms: "1564013799919-ab600027ffc6", villaWhite: "1512917774080-9991f1c4c750",
  living1: "1502672260266-1c1ef2d93688", living2: "1522708323590-d24dbb6b0267", living3: "1560448204-e02f11c3d0e2", living4: "1493809842364-78817add7ffb",
  kitchen: "1484154218962-a197022b5858", office1: "1497366216548-37526070297c", office2: "1497366811353-6870744d04b2", tower: "1486406146926-c627a92ad1ab",
  store1: "1441986300917-64674bd600d8", field: "1500382017468-9049fed747ef", barn: "1500076656116-558758c991c1", warehouse1: "1586528116311-ad8dd3c8310d",
  villa2: "1613490493576-7fde63acd811", villa3: "1613977257363-707ba9348227", villa4: "1580587771525-78b9dba3b914", house1: "1570129477492-45c003edd2be",
  apt1: "1545324418-cc1a3fa10c00", apt2: "1460317442991-0ec209397118", house2: "1449844908441-8829872d2607", house3: "1568605114967-8130f3a36994",
  house4: "1605276374104-dee2a0ed3cd6", bed1: "1616594039964-ae9021a400a0", bed2: "1505693416388-ac5ce068fe85", apt3: "1574362848149-11496d93a7c7",
  apt4: "1515263487990-61b07816b324", living5: "1600607687939-ce8a6c25118c", modern2: "1600566753190-17f0baa2a6c3", living6: "1600210492486-724fe5c67fb0",
  villa5: "1582268611958-ebfd161ef9cf", living7: "1604014237800-1c9102c219da", villa6: "1416331108676-a22ccb276e35", house5: "1625602812206-5ec545ca1231",
  bed3: "1595526114035-0d45ed16cfbf", office3: "1497215842964-222b430dc094", office4: "1604328698692-f76ea9498e76", office5: "1531973576160-7125cd663d86",
  duplex: "1567496898669-ee935f5f647a", crops: "1625246333195-78d9c38ad449", modern3: "1523217582562-09d0def993a6", commercial1: "1600047509807-ba8f99d2cdde",
  complex: "1594484208280-efa00f96fc21", farmhouse: "1558036117-15d82a90b9b1", store2: "1555529669-e69e7aa0ba9a", store3: "1567401893414-76b7b1e5a7a5",
  storefront: "1528698827591-e19ccd7bc23d", arcade: "1481437156560-3205f6a55735", warehouse2: "1553413077-190dd305871c", warehouse3: "1565610222536-ef125c59da2e",
  office6: "1497366754035-f200968a6e72", glass: "1554469384-e58fac16e23a", towers: "1449157291145-7efd050a4d0e", green: "1592982537447-7440770cbfc9",
  house6: "1628624747186-a941c476b7ef", dining: "1519643381401-22c77e60520e", towers2: "1582407947304-fd86f028f716", warehouse4: "1587293852726-70cdb56c2866",
} as const;
type Ph = keyof typeof PH;
const VIDEOS = ["https://www.youtube.com/watch?v=v3N_k-3vFYk", "https://www.youtube.com/watch?v=3NDmv_ZccoA", "https://www.youtube.com/watch?v=0pD1SWm8soQ", "https://www.youtube.com/watch?v=RKELLtEsc6U"];

type S = {
  t: string; sub: string; loc: string; pur: "SALE" | "RENT" | "LEASE"; price: number | null; pt?: "TOTAL" | "PER_MONTH" | "PER_YEAR";
  area: number; unit?: keyof typeof AREA_TO_SQFT; beds?: number; baths?: number; balc?: number; floor?: number; floors?: number;
  furn?: "UNFURNISHED" | "SEMI_FURNISHED" | "FURNISHED"; age?: number; feat?: boolean; avail?: "READY_TO_MOVE" | "UNDER_CONSTRUCTION" | "AVAILABLE_FROM";
  am: string[]; img: Ph[]; video?: number; note: string;
};

const APT = ["Parking", "Lift", "24x7 Security", "CCTV", "Power Backup", "Water Supply", "Balcony"];
const LUX = [...APT, "Swimming Pool", "Gym", "Clubhouse", "Children's Play Area", "Garden"];
const COM = ["Parking", "Lift", "24x7 Security", "CCTV", "Power Backup", "Fire Safety", "Air Conditioning", "Wi-Fi Ready"];
const LAND = ["Road Access", "Water Supply", "Boundary Wall"];

const SAMPLES: S[] = [
  { t: "2 BHK Apartment near Barasat Station", sub: "apartments", loc: "barasat", pur: "SALE", price: 3850000, area: 950, beds: 2, baths: 2, balc: 1, floor: 3, floors: 5, furn: "SEMI_FURNISHED", age: 2, am: APT, img: ["apt3", "living2", "kitchen", "bed2"], note: "a bright, well-ventilated home a short walk from Barasat station and Jessore Road" },
  { t: "3 BHK Family Flat in Madhyamgram", sub: "apartments", loc: "madhyamgram", pur: "SALE", price: 5200000, area: 1180, beds: 3, baths: 2, balc: 2, floor: 2, floors: 4, furn: "UNFURNISHED", age: 1, feat: true, am: APT, img: ["apt1", "living4", "bed3", "kitchen"], note: "a spacious corner flat in a quiet residential pocket of Madhyamgram" },
  { t: "Premium 3 BHK in New Town Action Area I", sub: "apartments", loc: "new-town", pur: "SALE", price: 9500000, area: 1450, beds: 3, baths: 3, balc: 2, floor: 9, floors: 18, furn: "SEMI_FURNISHED", age: 0, feat: true, avail: "UNDER_CONSTRUCTION", am: LUX, img: ["complex", "living5", "bed1", "living6"], note: "a high-floor residence in a gated complex with open city views" },
  { t: "Furnished 2 BHK for Rent in Rajarhat", sub: "apartments", loc: "rajarhat", pur: "RENT", price: 18000, pt: "PER_MONTH", area: 1020, beds: 2, baths: 2, balc: 1, floor: 5, floors: 10, furn: "FURNISHED", age: 4, am: APT, img: ["apt2", "living1", "bed2", "dining"], note: "a move-in-ready furnished flat close to the IT corridor and Axis Mall" },
  { t: "3 BHK Apartment for Rent in Salt Lake", sub: "apartments", loc: "salt-lake", pur: "RENT", price: 35000, pt: "PER_MONTH", area: 1350, beds: 3, baths: 2, balc: 2, floor: 2, floors: 4, furn: "SEMI_FURNISHED", age: 8, am: APT, img: ["apt4", "living3", "bed3", "kitchen"], note: "a well-kept flat in a leafy Salt Lake block, ideal for families" },
  { t: "Luxury 4 BHK Residence in South Kolkata", sub: "apartments", loc: "kolkata", pur: "SALE", price: 18500000, area: 2200, beds: 4, baths: 4, balc: 3, floor: 11, floors: 20, furn: "FURNISHED", age: 1, feat: true, am: LUX, img: ["towers2", "living7", "bed1", "living6"], video: 2, note: "a large, finely finished residence with premium fittings and skyline views" },

  { t: "Independent 4 BHK House in Barrackpore", sub: "independent-houses", loc: "barrackpore", pur: "SALE", price: 11000000, area: 2400, beds: 4, baths: 3, balc: 2, floors: 2, furn: "UNFURNISHED", age: 6, feat: true, am: ["Parking", "Garden", "Water Supply", "Boundary Wall", "Power Backup"], img: ["house1", "house3", "living4", "bed2"], note: "a two-storey family home on its own plot with a private garden" },
  { t: "Ready 3 BHK House in Barasat", sub: "independent-houses", loc: "barasat", pur: "SALE", price: 7500000, area: 1800, beds: 3, baths: 2, balc: 1, floors: 2, furn: "SEMI_FURNISHED", age: 3, am: ["Parking", "Garden", "Water Supply", "Boundary Wall"], img: ["house2", "house5", "living1", "kitchen"], note: "a ready-to-move independent home with covered parking and a front lawn" },
  { t: "3 BHK House for Rent in Madhyamgram", sub: "independent-houses", loc: "madhyamgram", pur: "RENT", price: 22000, pt: "PER_MONTH", area: 1600, beds: 3, baths: 2, balc: 1, floors: 2, furn: "SEMI_FURNISHED", age: 9, am: ["Parking", "Water Supply", "Balcony"], img: ["house6", "house4", "living3"], note: "an entire independent house available for a family on long-term rent" },
  { t: "Independent House with Terrace in Howrah", sub: "independent-houses", loc: "howrah", pur: "SALE", price: 6800000, area: 1550, beds: 3, baths: 2, balc: 1, floors: 2, furn: "UNFURNISHED", age: 10, am: ["Parking", "Water Supply", "Road Access"], img: ["house4", "house1", "bed3"], note: "a solid, well-maintained house with a private roof terrace" },

  { t: "Contemporary Villa with Pool in New Town", sub: "villas", loc: "new-town", pur: "SALE", price: 32000000, area: 3800, beds: 5, baths: 5, balc: 3, floors: 3, furn: "FURNISHED", age: 1, feat: true, am: LUX, img: ["villaPool", "villa2", "living7", "bed1"], video: 0, note: "an architect-designed villa with a private pool and landscaped deck" },
  { t: "4 BHK Garden Villa in Rajarhat", sub: "villas", loc: "rajarhat", pur: "SALE", price: 24000000, area: 3100, beds: 4, baths: 4, balc: 2, floors: 2, furn: "SEMI_FURNISHED", age: 2, feat: true, am: LUX, img: ["villa4", "villa3", "living5", "bed3"], video: 1, note: "a gated-community villa surrounded by mature greenery" },
  { t: "Luxury Villa for Rent in New Town", sub: "villas", loc: "new-town", pur: "RENT", price: 120000, pt: "PER_MONTH", area: 3400, beds: 4, baths: 4, balc: 3, floors: 2, furn: "FURNISHED", age: 3, am: LUX, img: ["villaWhite", "villa5", "living6", "bed1"], video: 3, note: "a fully furnished villa suited to senior executives and expatriate families" },
  { t: "Modern Villa near Barasat Bypass", sub: "villas", loc: "barasat", pur: "SALE", price: 16000000, area: 2800, beds: 4, baths: 3, balc: 2, floors: 2, furn: "UNFURNISHED", age: 0, avail: "UNDER_CONSTRUCTION", am: ["Parking", "Garden", "24x7 Security", "Swimming Pool", "Power Backup"], img: ["villaPalms", "villa6", "modern2"], note: "a new-build villa in a small boutique enclave" },
  { t: "Designer Duplex in Salt Lake", sub: "duplex-houses", loc: "salt-lake", pur: "SALE", price: 19000000, area: 2600, beds: 4, baths: 4, balc: 2, floor: 3, floors: 4, furn: "FURNISHED", age: 4, am: [...APT, "Air Conditioning"], img: ["duplex", "modern3", "living5", "bed2"], note: "a double-height duplex with a private terrace in central Salt Lake" },

  { t: "Retail Shop on Main Road, Kolkata", sub: "shops", loc: "kolkata", pur: "SALE", price: 8500000, area: 420, floor: 0, floors: 4, furn: "UNFURNISHED", age: 5, feat: true, am: ["CCTV", "Power Backup", "Road Access"], img: ["storefront", "store3", "store2"], note: "a ground-floor shop with wide frontage and steady footfall" },
  { t: "Shop for Rent near Barasat Market", sub: "shops", loc: "barasat", pur: "RENT", price: 35000, pt: "PER_MONTH", area: 300, floor: 0, floors: 3, furn: "UNFURNISHED", age: 7, am: ["CCTV", "Road Access", "Water Supply"], img: ["store1", "storefront"], note: "a compact shop in the busiest stretch of Barasat's retail market" },
  { t: "Corner Shop on Lease in Howrah", sub: "shops", loc: "howrah", pur: "LEASE", price: 40000, pt: "PER_MONTH", area: 480, floor: 0, floors: 2, furn: "UNFURNISHED", age: 6, am: ["CCTV", "Power Backup", "Road Access"], img: ["store3", "store1"], note: "a corner shop with two-side visibility, available on long lease" },
  { t: "Showroom Space in Salt Lake", sub: "showrooms", loc: "salt-lake", pur: "RENT", price: 180000, pt: "PER_MONTH", area: 2500, floor: 0, floors: 5, furn: "SEMI_FURNISHED", age: 3, am: COM, img: ["arcade", "store2", "office6"], note: "a double-frontage showroom suited to automobile, furniture or lifestyle brands" },

  { t: "Ready Office in Salt Lake Sector V", sub: "offices", loc: "salt-lake", pur: "RENT", price: 95000, pt: "PER_MONTH", area: 1800, floor: 6, floors: 12, furn: "FURNISHED", age: 5, feat: true, am: COM, img: ["office1", "office3", "office5"], note: "a plug-and-play office with workstations, cabins and a meeting room" },
  { t: "Office Space for Sale in New Town", sub: "offices", loc: "new-town", pur: "SALE", price: 13500000, area: 1600, floor: 8, floors: 15, furn: "UNFURNISHED", age: 1, am: COM, img: ["office2", "office6", "glass"], note: "a bare-shell office in a Grade-A tower, ready for your own fit-out" },
  { t: "Corporate Office Floor on Lease, Kolkata", sub: "offices", loc: "kolkata", pur: "LEASE", price: 250000, pt: "PER_MONTH", area: 4500, floor: 4, floors: 10, furn: "SEMI_FURNISHED", age: 6, am: COM, img: ["office4", "office1", "office2"], note: "a full floor in a central business address" },

  { t: "Commercial Building in Rajarhat", sub: "commercial-buildings", loc: "rajarhat", pur: "SALE", price: 140000000, area: 22000, floors: 6, furn: "UNFURNISHED", age: 2, feat: true, am: COM, img: ["glass", "tower", "office5"], note: "a standalone six-storey building on a main arterial road" },
  { t: "Commercial Building on Lease in Howrah", sub: "commercial-buildings", loc: "howrah", pur: "LEASE", price: 650000, pt: "PER_MONTH", area: 15000, floors: 5, furn: "UNFURNISHED", age: 8, am: COM, img: ["commercial1", "towers"], note: "an entire building suited to offices, training centres or a hospital" },
  { t: "Mixed-use Building in Central Kolkata", sub: "commercial-buildings", loc: "kolkata", pur: "SALE", price: 95000000, area: 12000, floors: 5, furn: "UNFURNISHED", age: 12, am: ["Lift", "Parking", "Power Backup", "Fire Safety"], img: ["towers", "tower"], note: "a mixed-use building with retail on the ground floor and offices above" },
  { t: "Warehouse on Lease near Kona Expressway", sub: "warehouses", loc: "howrah", pur: "LEASE", price: 320000, pt: "PER_MONTH", area: 16000, floors: 1, furn: "UNFURNISHED", age: 4, am: ["Parking", "24x7 Security", "CCTV", "Road Access", "Fire Safety"], img: ["warehouse3", "warehouse2", "warehouse1"], note: "a high-ceiling warehouse with truck access and loading bays" },
  { t: "Godown for Rent in Barrackpore", sub: "warehouses", loc: "barrackpore", pur: "RENT", price: 110000, pt: "PER_MONTH", area: 6000, floors: 1, furn: "UNFURNISHED", age: 7, am: ["Road Access", "24x7 Security", "Water Supply"], img: ["warehouse4", "warehouse3"], note: "a secure godown close to BT Road" },
  { t: "Commercial Plot on Main Road, Barasat", sub: "commercial-plots", loc: "barasat", pur: "SALE", price: 9000000, area: 6, unit: "KATHA", am: LAND, img: ["field", "green"], note: "a road-facing commercial plot suitable for a showroom or office block" },

  { t: "3 Katha Residential Land in Barasat", sub: "residential-land", loc: "barasat", pur: "SALE", price: 2400000, area: 3, unit: "KATHA", am: LAND, img: ["green", "field"], note: "a rectangular plot in a developing residential neighbourhood" },
  { t: "4 Katha Plot near Madhyamgram Station", sub: "residential-land", loc: "madhyamgram", pur: "SALE", price: 3600000, area: 4, unit: "KATHA", feat: true, am: LAND, img: ["field", "green"], note: "a plot ready for construction, close to the station" },
  { t: "5 Katha Land in Habra, North 24 Parganas", sub: "residential-land", loc: "habra", pur: "SALE", price: 1800000, area: 5, unit: "KATHA", am: LAND, img: ["green", "farmhouse"], note: "affordable land in a growing town with good rail connectivity" },
  { t: "2 Bigha Agricultural Land in Habra", sub: "agricultural-land", loc: "habra", pur: "SALE", price: 2800000, area: 2, unit: "BIGHA", am: ["Road Access", "Water Supply"], img: ["crops", "field", "barn"], note: "fertile, irrigated farmland with year-round water" },
  { t: "5 Bigha Farmland near Barasat", sub: "agricultural-land", loc: "barasat", pur: "SALE", price: 5500000, area: 5, unit: "BIGHA", am: ["Road Access", "Water Supply"], img: ["field", "crops", "green"], note: "a large contiguous parcel suited to farming or a farmhouse" },
  { t: "Agricultural Land on Lease in Howrah", sub: "agricultural-land", loc: "howrah", pur: "LEASE", price: 60000, pt: "PER_YEAR", area: 3, unit: "BIGHA", am: ["Road Access", "Water Supply"], img: ["barn", "crops"], note: "cultivable land available on annual lease" },
  { t: "8 Katha Commercial Land in Rajarhat", sub: "commercial-land", loc: "rajarhat", pur: "SALE", price: 22000000, area: 8, unit: "KATHA", am: LAND, img: ["green", "field"], note: "commercial land close to the main road, suited to retail or hospitality" },
  { t: "2 Acre Industrial Land near Howrah", sub: "industrial-land", loc: "howrah", pur: "SALE", price: 45000000, area: 2, unit: "ACRE", am: LAND, img: ["field", "warehouse3"], note: "industrial land with highway access, suited to warehousing or light manufacturing" },
];

function describe(s: S, subName: string, locName: string) {
  const lines = [`Sample listing — demonstration content, not a real property.`, ``, `This property in ${locName} is ${s.note}.`];
  if (s.beds) lines.push(`It offers ${s.beds} bedrooms and ${s.baths} bathrooms across ${s.area.toLocaleString("en-IN")} sq.ft, with natural light in every room and practical storage.`);
  else if (s.unit && s.unit !== "SQFT") lines.push(`The land measures ${s.area} ${s.unit.toLowerCase()} with clear access and is easy to inspect.`);
  else lines.push(`The space measures ${s.area.toLocaleString("en-IN")} sq.ft with a flexible layout.`);
  lines.push(`The area is well connected by road and public transport, with schools, healthcare and daily shopping nearby. Contact our team to arrange a site visit and to review documents.`);
  return lines.join("\n");
}

async function main() {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD");
  const admin =
    (await db.user.findUnique({ where: { username: ADMIN_USERNAME } })) ??
    (await db.user.create({ data: { username: ADMIN_USERNAME, name: "RASA Admin", role: "ADMIN", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) } }));
  console.log("admin:", admin.username);

  for (const [ci, c] of CATEGORIES.entries()) {
    const cat = await db.category.upsert({ where: { slug: c.slug }, update: {}, create: { name: c.name, slug: c.slug, sort: ci } });
    for (const [si, [name, slug, hasRooms, hasBuilding, showOnHome]] of c.subs.entries())
      await db.subcategory.upsert({ where: { slug }, update: {}, create: { name, slug, hasRooms, hasBuilding, showOnHome, sort: si, categoryId: cat.id } });
  }
  for (const [i, [name, city, district, showOnHome, lat, lng]] of LOCATIONS.entries())
    await db.location.upsert({ where: { slug: slugify(name) }, update: {}, create: { name, slug: slugify(name), city, district, showOnHome, sort: i, lat, lng } });
  for (const [name, icon] of AMENITIES) await db.amenity.upsert({ where: { name }, update: {}, create: { name, icon } });

  const cache = new Map<Ph, Buffer>();
  const photo = async (k: Ph) => {
    if (!cache.has(k)) {
      const res = await fetch(U(PH[k]));
      if (!res.ok) throw new Error(`download failed ${k}: ${res.status}`);
      cache.set(k, Buffer.from(await res.arrayBuffer()));
    }
    return saveImage(cache.get(k)!);
  };

  if (!(await db.banner.count())) {
    const slides: [string, string, string, string, Ph][] = [
      ["Find a Place That Feels Like Home", "Local homes from trusted neighbourhood brokers and owners across Kolkata and North 24 Parganas.", "Explore homes", "/residential", "modernDusk"],
      ["Discover Premium Properties", "Handpicked villas and residences, listed by brokers who know the locality.", "View featured", "/properties?sort=featured", "villaPool"],
      ["Your Next Investment Starts Here", "Shops, offices, commercial buildings and land from local brokers in growing areas.", "Explore commercial", "/commercial", "tower"],
    ];
    for (const [i, [title, subtitle, ctaLabel, ctaUrl, img]] of slides.entries())
      await db.banner.create({ data: { title, subtitle, ctaLabel, ctaUrl, image: await photo(img), sort: i } });
    console.log("banners: 3");
  }

  const subs = new Map((await db.subcategory.findMany()).map((s) => [s.slug, s]));
  const locs = new Map((await db.location.findMany()).map((l) => [l.slug, l]));
  const ams = new Map((await db.amenity.findMany()).map((a) => [a.name, a.id]));
  let created = 0;
  for (const [i, s] of SAMPLES.entries()) {
    const slug = slugify(s.t);
    if (await db.property.findUnique({ where: { slug } })) continue;
    const sub = subs.get(s.sub)!, loc = locs.get(s.loc)!;
    const unit = s.unit ?? "SQFT";
    const files: string[] = [];
    for (const k of s.img) files.push(await photo(k));
    await db.property.create({
      data: {
        title: s.t, slug, description: describe(s, sub.name, loc.name), purpose: s.pur, status: "PUBLISHED", isSample: true,
        availability: s.avail ?? "READY_TO_MOVE", featured: !!s.feat, subcategoryId: sub.id, locationId: loc.id, ownerId: admin.id,
        price: s.price, priceType: s.pt ?? "TOTAL", negotiable: i % 3 === 0,
        area: s.area, areaUnit: unit, areaSqft: Math.round(s.area * AREA_TO_SQFT[unit]),
        bedrooms: s.beds ?? null, bathrooms: s.baths ?? null, balconies: s.balc ?? null,
        floorNo: s.floor ?? null, totalFloors: s.floors ?? null, furnishing: s.furn ?? null, ageYears: s.age ?? null,
        address: `Sample address, ${loc.name}`, showAddress: false,
        landmarks: (LANDMARKS[s.loc] ?? []).map(([name, type, distance]) => ({ name, type, distance })),
        videoUrls: s.video !== undefined ? [VIDEOS[s.video]] : [],
        publishedAt: new Date(Date.now() - i * 36e5 * 7),
        images: { create: files.map((file, sort) => ({ file, sort })) },
        amenities: { create: s.am.filter((n) => ams.has(n)).map((n) => ({ amenityId: ams.get(n)! })) },
      },
    });
    created++;
    console.log(`  + ${s.t}`);
  }
  console.log(`sample properties created: ${created}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
