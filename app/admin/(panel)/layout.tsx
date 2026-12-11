import Link from "next/link";
import type { Metadata } from "next";
import { Building, ExternalLink, Image as ImageIcon, Inbox, LayoutDashboard, LogOut, MapPinned, ScrollText, Settings, Sparkles, Tags } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/admin/properties", "Properties", Building],
  ["/admin/enquiries", "Enquiries", Inbox],
  ["/admin/categories", "Categories & types", Tags],
  ["/admin/locations", "Locations", MapPinned],
  ["/admin/amenities", "Amenities", Sparkles],
  ["/admin/banners", "Homepage banners", ImageIcon],
  ["/admin/settings", "Website & SEO settings", Settings],
  ["/admin/audit", "Audit log", ScrollText],
] as const;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireAdmin();
  return (
    <div className="flex min-h-screen flex-col bg-ivory/50 lg:flex-row">
      <aside className="bg-charcoal text-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/admin" className="font-serif text-xl">RASA <span className="text-beige">Admin</span></Link>
          <Link href="/" target="_blank" className="text-white/60 hover:text-white" aria-label="Open website"><ExternalLink className="size-4" /></Link>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible" aria-label="Admin">
          {NAV.map(([href, label, Icon]) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/75 hover:bg-white/10 hover:text-white">
              <Icon className="size-4" /> {label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="border-t border-white/10 px-5 py-3 lg:py-4">
          <p className="text-xs text-white/50">Signed in as</p>
          <p className="text-sm font-semibold">{user.name}</p>
          <button className="mt-3 flex items-center gap-2 text-sm text-white/70 hover:text-white"><LogOut className="size-4" /> Sign out</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
