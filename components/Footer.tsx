import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { telLink, waLink } from "@/lib/format";
import type { Settings } from "@/lib/queries";
import { BrandIcon } from "./icons";
import { Logo } from "./Header";

type Nav = { categories: { name: string; slug: string }[]; locations: { name: string; slug: string; showOnHome: boolean }[] };

export function Footer({ s, nav }: { s: Settings; nav: Nav }) {
  const socials = (["facebook", "instagram", "youtube", "linkedin"] as const).filter((k) => s[k]);
  const col = "space-y-2.5 text-sm text-white/70";
  const link = "transition hover:text-white";
  return (
    <footer className="mt-auto bg-charcoal text-white">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">{s.tagline}</p>
          {socials.length > 0 && (
            <div className="mt-5 flex gap-2">
              {socials.map((k) => (
                <a key={k} href={s[k]} target="_blank" rel="noopener noreferrer" aria-label={k} className="rounded-full bg-white/10 p-2.5 transition hover:bg-beige hover:text-charcoal">
                  <BrandIcon name={k} />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-4 font-semibold">Quick links</h3>
          <ul className={col}>
            {[["/properties", "All properties"], ["/properties/for-sale", "Buy"], ["/properties/for-rent", "Rent"], ["/properties/for-lease", "Lease"], ["/about", "About us"], ["/contact", "List your property"], ["/contact", "Contact"]].map(([h, l]) => (
              <li key={h}><Link href={h} className={link}>{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-semibold">Categories</h3>
          <ul className={col}>
            {nav.categories.map((c) => (
              <li key={c.slug}><Link href={`/${c.slug}`} className={link}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-semibold">Popular locations</h3>
          <ul className={col}>
            {nav.locations.filter((l) => l.showOnHome).slice(0, 8).map((l) => (
              <li key={l.slug}><Link href={`/location/${l.slug}`} className={link}>{l.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-semibold">Get in touch</h3>
          <ul className={col}>
            <li><a href={telLink(s.phone)} className={`flex items-center gap-2 ${link}`}><Phone className="size-4 text-beige" /> {s.phone}</a></li>
            <li><a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 ${link}`}><BrandIcon name="whatsapp" className="size-4 text-beige" /> Chat on WhatsApp</a></li>
            {s.email && <li><a href={`mailto:${s.email}`} className={`flex items-center gap-2 ${link}`}><Mail className="size-4 text-beige" /> {s.email}</a></li>}
            {s.address && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-beige" /> {s.address}</li>}
            <li className="text-white/50">{s.office_hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/55 sm:flex-row">
          <p>© {new Date().getFullYear()} {s.site_name}. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy-policy" className={link}>Privacy Policy</Link>
            <Link href="/terms" className={link}>Terms &amp; Conditions</Link>
            <Link href="/admin/login" className={link} rel="nofollow">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
