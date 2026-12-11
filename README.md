# RASA ESTATE — Real Estate Marketplace

Live: https://realestate.rasatech.in · Admin: `/admin/login`

Next.js 16 (App Router, TypeScript, Tailwind 4) · Prisma 6 · MariaDB/MySQL · sharp · PM2 · nginx

## Project layout

```
app/(site)/        public pages: home, /properties, /properties/for-sale|rent|lease,
                   /residential|commercial|land, /location/[slug], /property/[slug], about, contact, legal
app/admin/         login + panel (dashboard, properties 7-step form, enquiries, categories, locations,
                   amenities, banners, settings, audit log); all writes in app/admin/actions.ts
app/actions.ts     public enquiry submission (validated, rate-limited, honeypot)
components/        UI (cards, carousels, gallery, filters, property view)
lib/               db client, auth (sessions/bcrypt/rate-limit), queries (search), uploads (sharp), formatting
prisma/            schema.prisma, migrations/, seed.ts (reference data + clearly-marked sample listings)
deploy/            deploy.sh, nginx.conf, backup.sh
```

## Environment variables (`.env`, never committed — see `.env.example`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | `mysql://USER:PASSWORD@127.0.0.1:3306/real_estate` |
| `SITE_URL` | Public base URL, used for canonical URLs, sitemap, Open Graph, WhatsApp links |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Only read by `npm run db:seed` to create the first admin. Remove afterwards. |
| `UPLOAD_DIR` (optional) | Defaults to `public/uploads` |

## Local development

```bash
npm ci
cp .env.example .env          # fill in
npx prisma migrate deploy     # create tables
npm run db:seed               # categories, locations, amenities, banners, admin, sample listings
npm run dev
```

## Production (VPS)

- App lives in `/var/www/realestate` (a git clone of this repo), runs under PM2 as `rasa-estate` on `127.0.0.1:3150` (`ecosystem.config.cjs`).
- nginx site `/etc/nginx/sites-available/realestate.rasatech.in` (copy of `deploy/nginx.conf`) proxies to the app and serves `/uploads/` directly from disk. HTTPS by Let's Encrypt (`certbot --nginx`), auto-renewing.
- Uploaded media: `/var/www/realestate/public/uploads` (git-ignored). Each photo is stored as 480/960/1600px WebP; originals are not kept.

**Deploy an update:** push to `main`, then on the server

```bash
cd /var/www/realestate && bash deploy/deploy.sh
```

(pull → `npm ci` → `prisma migrate deploy` → low-priority build → `pm2 reload`). The site may return errors for the few minutes the build runs.

**Schema changes:** edit `prisma/schema.prisma`, then generate a new migration SQL with
`npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/<timestamp>_<name>/migration.sql`
(avoids `migrate dev`, which needs a shadow database). `deploy.sh` applies it.

## Backups

`deploy/backup.sh` dumps only the `real_estate` database nightly at 02:30 to `/var/www/realestate/backups` (14 days kept), via `/etc/cron.d/realestate-backup`.
Restore: `gunzip -c backups/real_estate-YYYY-MM-DD.sql.gz | mysql -u USER -p real_estate`.
Back up `public/uploads/` as well (e.g. `tar czf uploads.tgz public/uploads`). For real protection, copy both off the server regularly.

## Security notes

- Admin sessions: random token in an HttpOnly, SameSite=Lax, Secure cookie; only its SHA-256 is stored (`Session` table); 7-day expiry; sign-out deletes it.
- Passwords: bcrypt (cost 12). Login rate-limited per IP; account locks for 15 min after 5 failures.
- Server Actions are CSRF-protected by Next.js (Origin/Host check). All input validated with zod. Prisma parameterises every query.
- Uploads are decoded by sharp (images) or checked for `%PDF-` magic bytes, given random names, and size-limited (10 MB each).
- Important admin actions are written to `AuditLog` (visible at `/admin/audit`).

## Sample data

Seeded listings have `isSample = true`, show a "Sample listing" badge and description notice, and can be removed in one click from the admin dashboard ("Delete sample data"). Photos are from Unsplash.

## Future: multiple brokers

The schema already supports it without a rebuild:

- `User.role` has `BROKER`; every `Property` has an `ownerId` (today: the admin).
- To enable brokers: add a broker sign-up/login page creating `role: BROKER` users (inactive until approved), a `/broker` panel that reuses `PropertyForm` but scopes all queries and actions to `ownerId = currentUser.id`, and a moderation step (broker saves → `DRAFT`, admin publishes). `requireAdmin()` already blocks brokers from `/admin`.
- Optional additions then: `Enquiry` routing by `property.ownerId`, a `Plan` table (listing limits) referenced from `User`, and per-broker contact details on the property page.
