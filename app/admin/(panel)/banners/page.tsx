import { Trash2 } from "lucide-react";
import { PropImg } from "@/components/PropImg";
import { ConfirmButton, SubmitButton } from "@/components/admin/ui";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { db } from "@/lib/db";
import { deleteCatalog, saveBanner } from "../../actions";

function Fields({ b }: { b?: { title: string; subtitle: string | null; ctaLabel: string | null; ctaUrl: string | null; sort: number; active: boolean } }) {
  return (
    <div className="grid flex-1 gap-3 sm:grid-cols-2">
      <input name="title" defaultValue={b?.title} placeholder="Heading" aria-label="Heading" className="input sm:col-span-2" />
      <input name="subtitle" defaultValue={b?.subtitle ?? ""} placeholder="Supporting text" aria-label="Supporting text" className="input sm:col-span-2" />
      <input name="ctaLabel" defaultValue={b?.ctaLabel ?? ""} placeholder="Button label" aria-label="Button label" className="input" />
      <input name="ctaUrl" defaultValue={b?.ctaUrl ?? ""} placeholder="Button link, e.g. /properties" aria-label="Button link" className="input" />
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label="Banner image" className="input" />
      <div className="flex items-center gap-4">
        <input name="sort" type="number" defaultValue={b?.sort ?? 0} aria-label="Sort order" className="input w-20" />
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} className="accent-forest" /> Active</label>
      </div>
    </div>
  );
}

export default async function Banners(props: PageProps<"/admin/banners">) {
  const rows = await db.banner.findMany({ orderBy: { sort: "asc" } });
  return (
    <>
      <PageTitle title="Homepage banners" />
      <Notice searchParams={props.searchParams} />
      <p className="mb-6 text-sm text-muted">Hero slides on the homepage. Use wide landscape photos (at least 1600px wide).</p>
      <div className="space-y-4">
        {rows.map((b) => (
          <div key={b.id} className="card flex flex-col gap-4 p-4 md:flex-row">
            <PropImg file={b.image} alt="" sizes="240px" className="aspect-video w-full rounded-lg md:w-60" />
            <form action={saveBanner} className="flex flex-1 flex-col gap-3">
              <input type="hidden" name="id" value={b.id} />
              <Fields b={b} />
              <div className="flex gap-2"><SubmitButton className="btn btn-outline">Save</SubmitButton></div>
            </form>
            <form action={deleteCatalog}>
              <input type="hidden" name="entity" value="banner" /><input type="hidden" name="id" value={b.id} />
              <ConfirmButton message="Delete this banner?" className="rounded-md p-2 text-red-600/70 hover:bg-red-50"><Trash2 className="size-4" /></ConfirmButton>
            </form>
          </div>
        ))}
      </div>
      <form action={saveBanner} className="card mt-6 flex flex-col gap-3 p-4">
        <h2 className="font-semibold">Add a banner</h2>
        <Fields />
        <div><SubmitButton>Add banner</SubmitButton></div>
      </form>
    </>
  );
}
