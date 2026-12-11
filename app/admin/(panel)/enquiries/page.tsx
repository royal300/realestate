import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { AutoSubmitSelect, ConfirmButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";
import { LABELS, propertyCode } from "@/lib/format";
import { deleteEnquiry, setEnquiryStatus } from "../../actions";

const PER_PAGE = 30;

export default async function Enquiries(props: PageProps<"/admin/enquiries">) {
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" && sp.status in LABELS.enquiryStatus ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const where: Prisma.EnquiryWhereInput = status ? { status: status as keyof typeof LABELS.enquiryStatus } : {};
  const [rows, total] = await Promise.all([
    db.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { property: { select: { id: true, title: true, slug: true } } } }),
    db.enquiry.count({ where }),
  ]);
  const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

  return (
    <>
      <PageTitle title="Enquiries" />
      <Notice searchParams={props.searchParams} />
      <div className="mb-4 flex flex-wrap gap-1 rounded-lg bg-white p-1 shadow-card sm:inline-flex">
        {[["", "All"], ...Object.entries(LABELS.enquiryStatus)].map(([v, l]) => (
          <Link key={v} href={`/admin/enquiries${v ? `?status=${v}` : ""}`} className={`rounded-md px-3 py-1.5 text-sm font-medium ${status === v ? "bg-forest text-white" : "text-charcoal/70"}`}>{l}</Link>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-charcoal/8 text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-3">Customer</th><th className="p-3">Property</th><th className="p-3">Message</th><th className="p-3">Received</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-charcoal/8 align-top">
            {rows.map((e) => (
              <tr key={e.id}>
                <td className="p-3">
                  <p className="font-semibold">{e.name}</p>
                  <a href={`tel:${e.phone}`} className="text-forest">{e.phone}</a>
                  {e.email && <a href={`mailto:${e.email}`} className="block text-muted">{e.email}</a>}
                </td>
                <td className="p-3">
                  {e.property ? (
                    <Link href={`/admin/properties/${e.property.id}`} className="hover:text-forest"><span className="font-semibold">{propertyCode(e.property.id)}</span><br />{e.property.title}</Link>
                  ) : <span className="text-muted">General</span>}
                </td>
                <td className="max-w-xs p-3 whitespace-pre-line text-charcoal/80">{e.message || "—"}</td>
                <td className="p-3 whitespace-nowrap text-muted">{fmt.format(e.createdAt)}</td>
                <td className="p-3">
                  <form action={setEnquiryStatus}>
                    <input type="hidden" name="id" value={e.id} />
                    <AutoSubmitSelect name="status" defaultValue={e.status} aria-label="Enquiry status" className="input w-36 py-1.5">
                      {Object.entries(LABELS.enquiryStatus).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </AutoSubmitSelect>
                  </form>
                </td>
                <td className="p-3">
                  <form action={deleteEnquiry}>
                    <input type="hidden" name="id" value={e.id} />
                    <ConfirmButton message="Delete this enquiry?" className="rounded-md p-2 text-red-600/70 hover:bg-red-50"><Trash2 className="size-4" /></ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="p-10 text-center text-muted">No enquiries.</td></tr>}
          </tbody>
        </table>
      </div>
      {total > PER_PAGE && (
        <div className="mt-4 flex justify-end gap-2">
          {page > 1 && <Link className="btn btn-outline" href={`/admin/enquiries?${new URLSearchParams({ ...(status && { status }), page: String(page - 1) })}`}>Previous</Link>}
          {page * PER_PAGE < total && <Link className="btn btn-outline" href={`/admin/enquiries?${new URLSearchParams({ ...(status && { status }), page: String(page + 1) })}`}>Next</Link>}
        </div>
      )}
    </>
  );
}
