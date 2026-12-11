"use server";

import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/auth";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  phone: z.string().trim().regex(/^\+?[\d\s-]{10,16}$/, "Please enter a valid phone number"),
  email: z.union([z.literal(""), z.email("Please enter a valid email")]),
  message: z.string().trim().max(2000),
  propertyId: z.coerce.number().int().positive().optional(),
});

export type EnquiryState = { ok?: boolean; error?: string };

export async function submitEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  if (form.get("website")) return { ok: true }; // honeypot: bots fill hidden fields
  if (!rateLimit(`enquiry:${await clientIp()}`, 5, 10 * 60_000)) {
    return { error: "Too many enquiries from your connection. Please call or WhatsApp us instead." };
  }
  const parsed = enquirySchema.safeParse({
    name: form.get("name") ?? "",
    phone: form.get("phone") ?? "",
    email: form.get("email") ?? "",
    message: form.get("message") ?? "",
    propertyId: form.get("propertyId") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { propertyId, email, ...rest } = parsed.data;
  const exists = propertyId ? await db.property.count({ where: { id: propertyId } }) : 0;
  await db.enquiry.create({ data: { ...rest, email: email || null, propertyId: exists ? propertyId : null } });
  return { ok: true };
}
