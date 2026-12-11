import { Trash2 } from "lucide-react";
import { AmenityIcon } from "@/components/icons";
import { ConfirmButton, SubmitButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";
import { deleteCatalog, saveAmenity } from "../../actions";

export default async function Amenities(props: PageProps<"/admin/amenities">) {
  const rows = await db.amenity.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { properties: true } } } });
  return (
    <>
      <PageTitle title="Amenities" />
      <Notice searchParams={props.searchParams} />
      <p className="mb-6 text-sm text-muted">
        Icon names come from <a href="https://lucide.dev/icons" target="_blank" rel="noopener noreferrer" className="text-forest underline">lucide.dev/icons</a> in PascalCase, e.g. Car, ShieldCheck, Waves, Dumbbell.
      </p>
      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((a) => (
          <div key={a.id} className="card flex items-center gap-2 p-3">
            <AmenityIcon name={a.icon} className="size-5 shrink-0 text-forest" />
            <form action={saveAmenity} className="flex flex-1 flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={a.id} />
              <input name="name" defaultValue={a.name} aria-label="Amenity name" className="input w-44 py-2" />
              <input name="icon" defaultValue={a.icon} aria-label="Icon name" className="input w-36 py-2" />
              <span className="text-xs text-muted">{a._count.properties} uses</span>
              <SubmitButton className="btn btn-outline py-1.5">Save</SubmitButton>
            </form>
            <form action={deleteCatalog}>
              <input type="hidden" name="entity" value="amenity" /><input type="hidden" name="id" value={a.id} />
              <ConfirmButton message={`Delete “${a.name}”? It will be removed from all properties.`} className="rounded-md p-2 text-red-600/70 hover:bg-red-50"><Trash2 className="size-4" /></ConfirmButton>
            </form>
          </div>
        ))}
      </div>
      <form action={saveAmenity} className="card mt-6 flex flex-wrap items-center gap-2 p-4">
        <input name="name" placeholder="Amenity name" aria-label="Amenity name" className="input w-52" />
        <input name="icon" placeholder="Icon (e.g. Wifi)" aria-label="Icon name" className="input w-44" />
        <SubmitButton>Add amenity</SubmitButton>
      </form>
    </>
  );
}
