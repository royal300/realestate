import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Archive, Copy, Eye, EyeOff, ExternalLink, Pencil, Plus, Star, Trash2, Upload } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { PropImg } from "@/components/PropImg";
import { db } from "@/lib/db";
import { formatPrice, LABELS, propertyCode } from "@/lib/format";
import { deleteProperty, duplicateProperty, setPropertyStatus, toggleFeatured } from "../../actions";

const TABS = [["", "All"], ["PUBLISHED", "Published"], ["DRAFT", "Drafts"], ["UNPUBLISHED", "Unpublished"], ["ARCHIVED", "Archived"]] as const;
const PER_PAGE = 25;

export default async function Properties(props: PageProps<"/admin/properties">) {
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.PropertyWhereInput = {
    ...(status && { status: status as Prisma.PropertyWhereInput["status"] }),
    ...(q && { OR: [{ title: { contains: q } }, { location: { name: { contains: q } } }, ...(/^re\d+$/i.test(q) ? [{ id: Number(q.slice(2)) - 1000 }] : [])] }),
  };
  const [rows, total] = await Promise.all([
    db.property.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { images: { take: 1, orderBy: { sort: "asc" } }, location: true, subcategory: true },
    }),
    db.property.count({ where }),
  ]);
  const self = `/admin/properties?${new URLSearchParams({ ...(status && { status }), ...(q && { q }), ...(page > 1 && { page: String(page) }) })}`;
  const iconBtn = "rounded-md p-2 text-charcoal/70 hover:bg-ivory hover:text-forest";

  return (
    <>
      <PageTitle title="Properties">
        <Link href="/admin/properties/new" className="btn btn-primary"><Plus className="size-4" /> Add property</Link>
      </PageTitle>
      <Notice searchParams={props.searchParams} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg bg-white p-1 shadow-card">
          {TABS.map(([v, l]) => (
            <Link key={v} href={`/admin/properties${v ? `?status=${v}` : ""}`} className={`rounded-md px-3 py-1.5 text-sm font-medium ${status === v ? "bg-forest text-white" : "text-charcoal/70 hover:text-forest"}`}>{l}</Link>
          ))}
        </div>
        <form className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search title, location or RE ID" className="input w-64" aria-label="Search properties" />
          <button className="btn btn-outline">Search</button>
        </form>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-charcoal/8 text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-3">Property</th><th className="p-3">Type</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-charcoal/8">
            {rows.map((p) => (
              <tr key={p.id} className="align-middle">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <PropImg file={p.images[0]?.file} alt="" sizes="80px" className="h-12 w-16 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <Link href={`/admin/properties/${p.id}`} className="line-clamp-1 font-semibold hover:text-forest">{p.title}</Link>
                      <p className="text-xs text-muted">{propertyCode(p.id)} · {p.location.name}{p.isSample ? " · Sample" : ""}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-charcoal/80">{p.subcategory.name}<br /><span className="text-xs text-muted">For {LABELS.purpose[p.purpose]}</span></td>
                <td className="p-3 font-medium">{formatPrice(p.price?.toString(), p.priceType)}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === "PUBLISHED" ? "bg-sage text-forest" : p.status === "DRAFT" ? "bg-beige/50" : "bg-charcoal/10"}`}>{LABELS.status[p.status]}</span>
                  {p.featured && <Star className="ml-1.5 inline size-4 fill-beige text-beige" aria-label="Featured" />}
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-0.5">
                    <Link href={`/admin/properties/${p.id}`} className={iconBtn} title="Edit"><Pencil className="size-4" /></Link>
                    {p.status === "PUBLISHED" ? (
                      <Link href={`/property/${p.slug}`} target="_blank" className={iconBtn} title="View live"><ExternalLink className="size-4" /></Link>
                    ) : (
                      <Link href={`/admin/properties/${p.id}/preview`} className={iconBtn} title="Preview"><Eye className="size-4" /></Link>
                    )}
                    <form action={setPropertyStatus}>
                      <input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value={self} />
                      <input type="hidden" name="status" value={p.status === "PUBLISHED" ? "UNPUBLISHED" : "PUBLISHED"} />
                      <button className={iconBtn} title={p.status === "PUBLISHED" ? "Unpublish" : "Publish"}>{p.status === "PUBLISHED" ? <EyeOff className="size-4" /> : <Upload className="size-4" />}</button>
                    </form>
                    <form action={toggleFeatured}>
                      <input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value={self} />
                      <button className={iconBtn} title={p.featured ? "Remove from featured" : "Mark as featured"}><Star className={`size-4 ${p.featured ? "fill-beige text-beige" : ""}`} /></button>
                    </form>
                    <form action={duplicateProperty}>
                      <input type="hidden" name="id" value={p.id} />
                      <button className={iconBtn} title="Duplicate"><Copy className="size-4" /></button>
                    </form>
                    {p.status !== "ARCHIVED" && (
                      <form action={setPropertyStatus}>
                        <input type="hidden" name="id" value={p.id} /><input type="hidden" name="back" value={self} /><input type="hidden" name="status" value="ARCHIVED" />
                        <button className={iconBtn} title="Archive"><Archive className="size-4" /></button>
                      </form>
                    )}
                    <form action={deleteProperty}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton message={`Permanently delete "${p.title}" and its photos? This cannot be undone.`} className="rounded-md p-2 text-red-600/70 hover:bg-red-50 hover:text-red-700"><Trash2 className="size-4" /></ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-10 text-center text-muted">No properties found.</td></tr>}
          </tbody>
        </table>
      </div>
      {total > PER_PAGE && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted">{total} properties</span>
          <div className="flex gap-2">
            {page > 1 && <Link className="btn btn-outline" href={`/admin/properties?${new URLSearchParams({ ...(status && { status }), ...(q && { q }), page: String(page - 1) })}`}>Previous</Link>}
            {page * PER_PAGE < total && <Link className="btn btn-outline" href={`/admin/properties?${new URLSearchParams({ ...(status && { status }), ...(q && { q }), page: String(page + 1) })}`}>Next</Link>}
          </div>
        </div>
      )}
    </>
  );
}
