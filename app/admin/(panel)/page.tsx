import Link from "next/link";
import { Plus } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";
import { formatPrice, LABELS, propertyCode } from "@/lib/format";
import { deleteSampleData } from "../actions";

export default async function Dashboard(props: PageProps<"/admin">) {
  const [byStatus, byPurpose, enquiries, newEnquiries, samples, recentEnq, recentProps] = await Promise.all([
    db.property.groupBy({ by: ["status"], _count: true }),
    db.property.groupBy({ by: ["purpose"], where: { status: "PUBLISHED" }, _count: true }),
    db.enquiry.count(),
    db.enquiry.count({ where: { status: "NEW" } }),
    db.property.count({ where: { isSample: true } }),
    db.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { property: { select: { id: true, title: true } } } }),
    db.property.findMany({ orderBy: { createdAt: "desc" }, take: 6, select: { id: true, title: true, status: true, price: true, priceType: true, createdAt: true } }),
  ]);
  const s = Object.fromEntries(byStatus.map((r) => [r.status, r._count]));
  const pu = Object.fromEntries(byPurpose.map((r) => [r.purpose, r._count]));
  const total = byStatus.reduce((a, r) => a + r._count, 0);
  const stats = [
    ["Total properties", total], ["Published", s.PUBLISHED ?? 0], ["Drafts", s.DRAFT ?? 0], ["Unpublished", (s.UNPUBLISHED ?? 0) + (s.ARCHIVED ?? 0)],
    ["Live for sale", pu.SALE ?? 0], ["Live for rent", pu.RENT ?? 0], ["Live for lease", pu.LEASE ?? 0], ["Enquiries", `${enquiries}${newEnquiries ? ` · ${newEnquiries} new` : ""}`],
  ];

  return (
    <>
      <PageTitle title="Dashboard">
        <Link href="/admin/properties/new" className="btn btn-primary"><Plus className="size-4" /> Add property</Link>
      </PageTitle>
      <Notice searchParams={props.searchParams} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
            <p className="mt-2 text-2xl font-bold text-forest">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recent enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-forest hover:underline">View all</Link>
          </div>
          {recentEnq.length ? (
            <ul className="divide-y divide-charcoal/8 text-sm">
              {recentEnq.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-medium">{e.name} · <a href={`tel:${e.phone}`} className="text-forest">{e.phone}</a></p>
                    <p className="truncate text-muted">{e.property ? `${propertyCode(e.property.id)} — ${e.property.title}` : "General enquiry"}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.status === "NEW" ? "bg-beige/60" : "bg-sage"}`}>{LABELS.enquiryStatus[e.status]}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No enquiries yet.</p>}
        </section>
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Recently added properties</h2>
            <Link href="/admin/properties" className="text-sm font-semibold text-forest hover:underline">View all</Link>
          </div>
          <ul className="divide-y divide-charcoal/8 text-sm">
            {recentProps.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/admin/properties/${p.id}`} className="min-w-0 truncate font-medium hover:text-forest">{propertyCode(p.id)} — {p.title}</Link>
                <span className="shrink-0 text-muted">{formatPrice(p.price?.toString(), p.priceType)} · {LABELS.status[p.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {samples > 0 && (
        <form action={deleteSampleData} className="card mt-8 flex flex-wrap items-center justify-between gap-4 border border-beige p-5">
          <p className="text-sm"><strong>{samples} sample listings</strong> are live for demonstration. Remove them once your real listings are added.</p>
          <ConfirmButton message={`Permanently delete all ${samples} sample listings and their photos?`} className="btn btn-outline border-red-300 text-red-700 hover:bg-red-50">Delete sample data</ConfirmButton>
        </form>
      )}
    </>
  );
}
