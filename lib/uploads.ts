import sharp from "sharp";
import { randomBytes } from "node:crypto";
import { mkdir, rm, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";

// Files live in public/uploads so `next dev` serves them; in production nginx serves /uploads directly.
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), "public", "uploads");
const IMG_DIR = path.join(UPLOAD_DIR, "p");
const DOC_DIR = path.join(UPLOAD_DIR, "docs");
const WIDTHS = [480, 960, 1600] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_PDF_BYTES = 10 * 1024 * 1024;

const newName = () => `${Date.now().toString(36)}${randomBytes(6).toString("hex")}`;

/** Decodes the image (rejects anything sharp can't read), writes 3 WebP sizes, returns the base name. */
export async function saveImage(input: Buffer) {
  if (input.length > MAX_IMAGE_BYTES) throw new Error("Image is larger than 10 MB");
  const meta = await sharp(input).metadata().catch(() => null);
  if (!meta || !["jpeg", "png", "webp", "avif", "heif"].includes(meta.format ?? "")) {
    throw new Error("Only JPG, PNG, WebP or AVIF images are allowed");
  }
  await mkdir(IMG_DIR, { recursive: true });
  const name = newName();
  await Promise.all(
    WIDTHS.map((w) =>
      sharp(input)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w === 1600 ? 80 : 76 })
        .toFile(path.join(IMG_DIR, `${name}-${w}.webp`)),
    ),
  );
  return name;
}

export async function copyImage(file: string) {
  const name = newName();
  await Promise.all(
    WIDTHS.map((w) => copyFile(path.join(IMG_DIR, `${file}-${w}.webp`), path.join(IMG_DIR, `${name}-${w}.webp`))),
  );
  return name;
}

export async function deleteImage(file: string) {
  if (!/^[a-z0-9]+$/.test(file)) return;
  await Promise.all(WIDTHS.map((w) => rm(path.join(IMG_DIR, `${file}-${w}.webp`), { force: true })));
}

/** Checks the %PDF magic bytes, stores under /uploads/docs, returns the public path. */
export async function savePdf(input: Buffer) {
  if (input.length > MAX_PDF_BYTES) throw new Error("PDF is larger than 10 MB");
  if (input.subarray(0, 5).toString("latin1") !== "%PDF-") throw new Error("Brochure must be a PDF file");
  await mkdir(DOC_DIR, { recursive: true });
  const name = `${newName()}.pdf`;
  await writeFile(path.join(DOC_DIR, name), input);
  return `/uploads/docs/${name}`;
}

export async function deletePdf(publicPath: string | null | undefined) {
  const m = publicPath?.match(/^\/uploads\/docs\/([a-z0-9]+\.pdf)$/);
  if (m) await rm(path.join(DOC_DIR, m[1]), { force: true });
}
