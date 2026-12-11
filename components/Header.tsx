"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, Menu, Phone, X } from "lucide-react";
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
    <Link href="/" aria-label="RASA Real Estate home" className={`inline-block ${light ? "rounded-xl bg-white p-2.5 shadow-lift" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.webp" alt="RASA Real Estate" width={900} height={268} className={`w-auto ${light ? "h-12 sm:h-14" : "h-11 sm:h-14"}`} />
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
    <header className={`sticky top-0 z-40 bg-white transition-shadow ${scrolled || open ? "shadow-card" : ""}`}>
      <div className="container-x flex h-[68px] items-center justify-between gap-6 sm:h-[76px]">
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
          <button
            className="grid size-11 place-items-center rounded-xl border border-charcoal/10 text-charcoal transition hover:bg-ivory lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu: solid full-height panel under the header */}
      <div
        className={`fixed inset-x-0 top-[68px] bottom-0 z-30 flex flex-col overflow-y-auto bg-white transition duration-300 lg:hidden ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <nav className="container-x flex flex-col py-2" aria-label="Mobile">
          {NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active(href) ? "page" : undefined}
              className={`flex items-center justify-between border-b border-charcoal/8 py-4 text-[17px] font-medium ${active(href) ? "text-forest" : "text-charcoal"}`}
            >
              <span className="flex items-center gap-3">
                {active(href) && <span className="h-5 w-1 rounded-full bg-beige" />}
                {label}
              </span>
              <ChevronRight className="size-5 text-charcoal/30" />
            </Link>
          ))}
        </nav>
        <div className="container-x mt-auto grid gap-3 border-t border-charcoal/8 bg-ivory/60 py-6">
          <a href={telLink(phone)} className="btn btn-primary py-3.5 text-base">
            <Phone className="size-4" /> Call {phone}
          </a>
          <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-outline py-3.5 text-base">
            Send an enquiry
          </Link>
        </div>
      </div>
    </header>
  );
}
