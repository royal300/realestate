import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { BrandIcon } from "@/components/icons";
import { telLink, waLink } from "@/lib/format";
import { getSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Call, WhatsApp or send an enquiry to RASA ESTATE — to find a property, or to list yours as a local broker or owner.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const s = await getSettings();
  const items = [
    [Phone, "Phone", s.phone, telLink(s.phone)],
    [null, "WhatsApp", "Chat with us", waLink(s.whatsapp, `Hi ${s.site_name}, I have a property enquiry.`)],
    [Mail, "Email", s.email, s.email && `mailto:${s.email}`],
    [MapPin, "Office", s.address, null],
    [Clock, "Hours", s.office_hours, null],
  ] as const;
  return (
    <section className="container-x py-14 lg:py-20">
      <div className="max-w-2xl">
        <p className="eyebrow">Contact</p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Let&apos;s find the right property</h1>
        <p className="mt-4 text-muted">Looking to buy, rent or lease? Tell us what you need and we&apos;ll connect you with the right local broker or owner. Are you a broker or owner with a property to list? Write to us too.</p>
      </div>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <ul className="space-y-4">
          {items.filter(([, , v]) => v).map(([Icon, label, value, href]) => (
            <li key={label} className="card flex items-center gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-forest/8 text-forest">
                {Icon ? <Icon className="size-5" /> : <BrandIcon name="whatsapp" className="size-5" />}
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
                {href ? (
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="font-semibold text-charcoal hover:text-forest">{value}</a>
                ) : (
                  <p className="font-semibold">{value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="card p-6 sm:p-8">
          <h2 className="font-serif text-2xl">Send us a message</h2>
          <p className="mt-1 text-sm text-muted">For property listing requests, mention “list my property” and your locality.</p>
          <div className="mt-5"><EnquiryForm /></div>
        </div>
      </div>
    </section>
  );
}
