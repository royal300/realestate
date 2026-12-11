import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";

const COOKIE = "re_session";
const SESSION_DAYS = 7;
const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

// shortcut: in-memory limiter works because the app runs as one PM2 process; move to DB/Redis if clustered.
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length <= max;
}

export async function login(username: string, password: string) {
  const ip = await clientIp();
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000)) return "Too many attempts. Please try again in 15 minutes.";

  const user = await db.user.findUnique({ where: { username } });
  if (!user || !user.active) {
    await bcrypt.compare(password, "$2b$12$C6UzMDM.H6dfI/f/IKcEeO5nZQyJ0tV3Pvh2dmvXJ9OjXbM8D0w6u"); // equalise timing
    return "Invalid username or password.";
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) return "Account temporarily locked. Try again later.";

  if (!(await bcrypt.compare(password, user.passwordHash))) {
    const fails = user.failedLogins + 1;
    await db.user.update({
      where: { id: user.id },
      data:
        fails >= MAX_FAILS
          ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
          : { failedLogins: fails },
    });
    return "Invalid username or password.";
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.$transaction([
    db.session.deleteMany({ where: { userId: user.id, expiresAt: { lt: new Date() } } }),
    db.session.create({ data: { id: sha256(token), userId: user.id, expiresAt } }),
    db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } }),
    db.auditLog.create({ data: { userId: user.id, action: "login", entity: "user", entityId: user.id, detail: ip } }),
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return null;
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: sha256(token) } });
  jar.delete(COOKIE);
}

export async function currentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: { id: sha256(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || !session.user.active) return null;
  return session.user;
}

/** Use in every admin page and server action. */
export async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== "ADMIN") redirect("/admin/login");
  return user;
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
