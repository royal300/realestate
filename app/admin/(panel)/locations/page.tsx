import { Trash2 } from "lucide-react";
import { ConfirmButton, SubmitButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";
import { deleteCatalog, saveLocation } from "../../actions";

const FIELDS = [["name", "Locality"], ["city", "City"], ["district", "District"], ["state", "State"]] as const;

export default async function Locations(props: PageProps<"/admin/locations">) {
  const rows = await db.location.findMany({ orderBy: [{ sort: "asc" }, { name: "asc" }], include: { _count: { select: { properties: true } } } });
  return (
    <>
      <PageTitle title="Locations" />
      <Notice searchParams={props.searchParams} />
      <p className="mb-6 text-sm text-muted">Each locality gets its own page at /location/&lt;slug&gt;. Tick “Home” to show it on the homepage and in the footer. The map pin (right-click the place in Google Maps and copy the numbers) powers “Find property near you”.</p>
      <div className="card divide-y divide-charcoal/8 p-2">
        {rows.map((l) => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 p-2">
            <form action={saveLocation} className="flex flex-1 flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={l.id} />
              {FIELDS.map(([k, label]) => <input key={k} name={k} defaultValue={l[k]} aria-label={label} className="input w-40 py-2" />)}
              <input name="pin" defaultValue={l.lat != null ? `${l.lat}, ${l.lng}` : ""} placeholder="Map pin: lat, lng" aria-label="Map pin (latitude, longitude)" className="input w-44 py-2" />
              <input name="sort" type="number" defaultValue={l.sort} aria-label="Sort order" className="input w-20 py-2" />
              <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" name="showOnHome" defaultChecked={l.showOnHome} className="accent-forest" /> Home</label>
              <span className="text-xs text-muted">{l._count.properties} listings · /location/{l.slug}</span>
              <SubmitButton className="btn btn-outline py-1.5">Save</SubmitButton>
            </form>
            <form action={deleteCatalog}>
              <input type="hidden" name="entity" value="location" /><input type="hidden" name="id" value={l.id} />
              <ConfirmButton message={`Delete “${l.name}”?`} className="rounded-md p-2 text-red-600/70 hover:bg-red-50"><Trash2 className="size-4" /></ConfirmButton>
            </form>
          </div>
        ))}
      </div>
      <form action={saveLocation} className="card mt-6 flex flex-wrap items-center gap-2 p-4">
        {FIELDS.map(([k, label]) => <input key={k} name={k} placeholder={label} defaultValue={k === "state" ? "West Bengal" : ""} aria-label={label} className="input w-40 py-2" />)}
        <input name="pin" placeholder="Map pin: lat, lng" aria-label="Map pin (latitude, longitude)" className="input w-44 py-2" />
        <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" name="showOnHome" className="accent-forest" /> Home</label>
        <SubmitButton>Add location</SubmitButton>
      </form>
    </>
  );
}
