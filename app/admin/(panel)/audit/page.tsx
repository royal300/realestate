import { PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";

export default async function Audit() {
  const rows = await db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { user: { select: { username: true } } } });
  const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  return (
    <>
      <PageTitle title="Audit log" />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-charcoal/8 text-xs tracking-wide text-muted uppercase">
            <tr><th className="p-3">When</th><th className="p-3">User</th><th className="p-3">Action</th><th className="p-3">Item</th><th className="p-3">Detail</th></tr>
          </thead>
          <tbody className="divide-y divide-charcoal/8">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="p-3 whitespace-nowrap text-muted">{fmt.format(r.createdAt)}</td>
                <td className="p-3">{r.user?.username ?? "—"}</td>
                <td className="p-3 font-medium">{r.action}</td>
                <td className="p-3">{r.entity}{r.entityId ? ` #${r.entityId}` : ""}</td>
                <td className="p-3 text-charcoal/75">{r.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Latest 200 entries.</p>
    </>
  );
}
