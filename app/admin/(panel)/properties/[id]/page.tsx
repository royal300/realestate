import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { Notice, PageTitle } from "@/components/admin/Notice";
import { propertyCode } from "@/lib/format";
import { PropertyForm } from "../PropertyForm";
import { formOptions, formProperty } from "../data";

export default async function EditProperty(props: PageProps<"/admin/properties/[id]">) {
  const id = Number((await props.params).id);
  const p = Number.isInteger(id) ? await formProperty(id) : null;
  if (!p) notFound();
  return (
    <>
      <PageTitle title={`Edit ${propertyCode(p.id)}`}>
        <Link href={p.status === "PUBLISHED" ? `/property/${p.slug}` : `/admin/properties/${p.id}/preview`} target="_blank" className="btn btn-outline">
          <Eye className="size-4" /> {p.status === "PUBLISHED" ? "View live" : "Preview"}
        </Link>
      </PageTitle>
      <Notice searchParams={props.searchParams} />
      <PropertyForm key={`${p.id}-${p.images.map((i) => i.id).join()}`} p={p} {...await formOptions()} />
    </>
  );
}
