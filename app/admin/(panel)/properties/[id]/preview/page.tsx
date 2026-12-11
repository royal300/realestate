import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyView } from "@/components/PropertyView";
import { LABELS } from "@/lib/format";
import { getProperty, getRelated, getSettings } from "@/lib/queries";

export default async function Preview(props: PageProps<"/admin/properties/[id]/preview">) {
  const p = await getProperty({ id: Number((await props.params).id) || 0 });
  if (!p) notFound();
  const [s, related] = await Promise.all([getSettings(), getRelated(p)]);
  return (
    <div className="-m-4 bg-white sm:-m-8">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-beige/40 px-6 py-3 text-sm">
        <span><strong>Preview</strong> — status: {LABELS.status[p.status]}. Visitors can only see published properties.</span>
        <Link href={`/admin/properties/${p.id}`} className="font-semibold text-forest underline">Back to edit</Link>
      </div>
      <PropertyView p={p} s={s} related={related} siteUrl={process.env.SITE_URL || ""} />
    </div>
  );
}
