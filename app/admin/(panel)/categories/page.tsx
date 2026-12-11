import { Trash2 } from "lucide-react";
import { ConfirmButton, SubmitButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";
import { deleteCatalog, saveCategory, saveSubcategory } from "../../actions";

function Del({ entity, id, name }: { entity: string; id: number; name: string }) {
  return (
    <form action={deleteCatalog}>
      <input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={id} />
      <ConfirmButton message={`Delete “${name}”?`} className="rounded-md p-2 text-red-600/70 hover:bg-red-50"><Trash2 className="size-4" /></ConfirmButton>
    </form>
  );
}

export default async function Categories(props: PageProps<"/admin/categories">) {
  const cats = await db.category.findMany({ orderBy: { sort: "asc" }, include: { subcategories: { orderBy: { sort: "asc" }, include: { _count: { select: { properties: true } } } } } });
  const check = "flex items-center gap-1.5 text-xs whitespace-nowrap";
  return (
    <>
      <PageTitle title="Categories & property types" />
      <Notice searchParams={props.searchParams} />
      <p className="mb-6 max-w-3xl text-sm text-muted">
        Categories have their own pages (e.g. /residential). For each property type choose which fields apply:
        <strong> Rooms</strong> = bedrooms/bathrooms/balconies, <strong>Building</strong> = floor/furnishing/age. <strong>Home</strong> shows a carousel on the homepage.
      </p>
      <div className="space-y-6">
        {cats.map((c) => (
          <section key={c.id} className="card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <form action={saveCategory} className="flex flex-1 flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={c.id} />
                <input name="name" defaultValue={c.name} className="input max-w-xs font-semibold" aria-label="Category name" />
                <input name="sort" type="number" defaultValue={c.sort} className="input w-20" aria-label="Sort order" />
                <span className="text-xs text-muted">/{c.slug}</span>
                <SubmitButton className="btn btn-outline py-2">Save</SubmitButton>
              </form>
              <Del entity="category" id={c.id} name={c.name} />
            </div>
            <div className="mt-4 divide-y divide-charcoal/8 border-t border-charcoal/8">
              {c.subcategories.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center gap-2 py-2">
                  <form action={saveSubcategory} className="flex flex-1 flex-wrap items-center gap-3">
                    <input type="hidden" name="id" value={s.id} /><input type="hidden" name="categoryId" value={c.id} />
                    <input name="name" defaultValue={s.name} className="input max-w-[220px] py-2" aria-label="Type name" />
                    <input name="sort" type="number" defaultValue={s.sort} className="input w-20 py-2" aria-label="Sort order" />
                    <label className={check}><input type="checkbox" name="hasRooms" defaultChecked={s.hasRooms} className="accent-forest" /> Rooms</label>
                    <label className={check}><input type="checkbox" name="hasBuilding" defaultChecked={s.hasBuilding} className="accent-forest" /> Building</label>
                    <label className={check}><input type="checkbox" name="showOnHome" defaultChecked={s.showOnHome} className="accent-forest" /> Home</label>
                    <span className="text-xs text-muted">{s._count.properties} listings</span>
                    <SubmitButton className="btn btn-outline py-1.5">Save</SubmitButton>
                  </form>
                  <Del entity="subcategory" id={s.id} name={s.name} />
                </div>
              ))}
              <form action={saveSubcategory} className="flex flex-wrap items-center gap-3 pt-3">
                <input type="hidden" name="categoryId" value={c.id} />
                <input name="name" placeholder={`New ${c.name.toLowerCase()} type`} className="input max-w-[220px] py-2" aria-label="New type name" />
                <label className={check}><input type="checkbox" name="hasRooms" className="accent-forest" /> Rooms</label>
                <label className={check}><input type="checkbox" name="hasBuilding" defaultChecked className="accent-forest" /> Building</label>
                <label className={check}><input type="checkbox" name="showOnHome" className="accent-forest" /> Home</label>
                <SubmitButton className="btn btn-primary py-1.5">Add type</SubmitButton>
              </form>
            </div>
          </section>
        ))}
        <form action={saveCategory} className="card flex flex-wrap items-center gap-2 p-5">
          <input name="name" placeholder="New category name" className="input max-w-xs" aria-label="New category name" />
          <SubmitButton>Add category</SubmitButton>
        </form>
      </div>
    </>
  );
}
