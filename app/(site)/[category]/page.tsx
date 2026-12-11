import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingPage } from "@/components/ListingPage";
import { getNav } from "@/lib/queries";

async function findCategory(slug: string) {
  return (await getNav()).categories.find((c) => c.slug === slug);
}

export async function generateMetadata(props: PageProps<"/[category]">): Promise<Metadata> {
  const c = await findCategory((await props.params).category);
  if (!c) return {};
  return {
    title: `${c.name} Properties`,
    description: `${c.subcategories.map((s) => s.name).join(", ")} for sale, rent and lease in Kolkata and nearby areas.`,
    alternates: { canonical: `/${c.slug}` },
  };
}

export default async function Page(props: PageProps<"/[category]">) {
  const c = await findCategory((await props.params).category);
  if (!c) notFound();
  return (
    <ListingPage
      title={`${c.name} properties`}
      intro={`${c.subcategories.map((s) => s.name).join(" · ")}`}
      basePath={`/${c.slug}`}
      preset={{ category: c.slug }}
      searchParams={await props.searchParams}
    />
  );
}
