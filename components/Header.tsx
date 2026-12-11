"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { telLink } from "@/lib/format";

const NAV = [
  ["/", "Home"],
  ["/properties/for-sale", "Buy"],
  ["/properties/for-rent", "Rent"],
  ["/properties/for-lease", "Lease"],
  ["/commercial", "Commercial"],
  ["/land", "Land"],
  ["/about", "About Us"],
  ["/contact", "Contact"],
] as const;

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="RASA ESTATE home">
      <span className={`grid size-9 place-items-center rounded-lg font-serif text-xl ${light ? "bg-white text-forest" : "bg-forest text-white"}`}>R</span>
      <span className={`leading-none ${light ? "text-white" : "text-charcoal"}`}>
        <span className="block font-serif text-xl tracking-wide">RASA</span>
        <span className={`block text-[10px] font-semibold tracking-[0.35em] ${light ? "text-beige" : "text-forest/70"}`}>ESTATE</span>
      </span>
    </Link>
  );
}

export function Header({ phone }: { phone: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow ${scrolled ? "shadow-card" : ""}`}>
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active(href) ? "text-forest" : "text-charcoal/75 hover:text-forest"
              }`}
              aria-current={active(href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={telLink(phone)} className="btn btn-primary hidden sm:inline-flex">
            <Phone className="size-4" /> {phone}
          </a>
          <button className="rounded-lg p-2 text-charcoal lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      <div className={`fixed inset-x-0 top-[72px] bottom-0 bg-white transition-all duration-300 lg:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}>
        <nav className="container-x flex flex-col py-4" aria-label="Mobile">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className={`border-b border-charcoal/8 py-4 text-lg font-medium ${active(href) ? "text-forest" : "text-charcoal"}`}>
              {label}
            </Link>
          ))}
          <a href={telLink(phone)} className="btn btn-primary mt-6 py-3">
            <Phone className="size-4" /> Call {phone}
          </a>
        </nav>
      </div>
    </header>
  );
}
